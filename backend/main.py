import os
import io
import base64
import httpx
from datetime import datetime
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from PIL import Image, ImageFilter, ImageEnhance
import logging

load_dotenv()

STABILITY_API_KEY = os.getenv('STABILITY_API_KEY', '')
STABILITY_API_HOST = os.getenv('STABILITY_API_HOST', 'api.stability.ai')

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="AI Image API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class GenerateRequest(BaseModel):
    prompt: str
    size: int = 768
    steps: int = 30
    cfg_scale: float = 7.5

class EnhanceRequest(BaseModel):
    image: str
    method: str = "denoise"
    strength: float = 1.0

@app.get("/health")
async def health_check():
    return {
        "status": "ok",
        "timestamp": datetime.now().isoformat(),
        "api_key": "configured" if STABILITY_API_KEY else "not_configured"
    }

@app.get("/api/info")
async def info():
    return {
        "name": "AI Image API",
        "version": "1.0.0",
        "ready": True
    }

@app.post("/api/generate")
async def generate_image(request: GenerateRequest):
    if not STABILITY_API_KEY:
        raise HTTPException(status_code=500, detail="API Key not configured")
    
    if not request.prompt.strip():
        raise HTTPException(status_code=400, detail="Prompt cannot be empty")
    
    if request.size not in [512, 768, 1024]:
        raise HTTPException(status_code=400, detail="Size must be 512, 768, or 1024")
    
    try:
        logger.info(f"Generating image: {request.prompt[:50]}...")
        
        url = f"https://{STABILITY_API_HOST}/v1/generation/stable-diffusion-xl-1024-v1-0/text-to-image"
        headers = {
            "authorization": f"Bearer {STABILITY_API_KEY}",
            "Content-Type": "application/json",
        }
        payload = {
            "steps": request.steps,
            "width": request.size,
            "height": request.size,
            "seed": 0,
            "cfg_scale": request.cfg_scale,
            "samples": 1,
            "text_prompts": [{"text": request.prompt, "weight": 1}],
        }
        
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(url, json=payload, headers=headers)
        
        if response.status_code != 200:
            raise HTTPException(status_code=response.status_code, detail="API error")
        
        resp_json = response.json()
        if resp_json.get("artifacts"):
            image_data = resp_json["artifacts"][0]["base64"]
            image_url = f"data:image/png;base64,{image_data}"
            logger.info("Image generated successfully")
            return {
                "image_url": image_url,
                "prompt": request.prompt,
                "size": request.size,
                "timestamp": datetime.now().isoformat()
            }
        else:
            raise HTTPException(status_code=500, detail="No image in response")
    
    except httpx.TimeoutException:
        raise HTTPException(status_code=504, detail="Request timeout")
    except Exception as e:
        logger.error(f"Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/enhance")
async def enhance_image(request: EnhanceRequest):
    try:
        image_data = base64.b64decode(request.image)
        image = Image.open(io.BytesIO(image_data)).convert('RGB')
        
        if request.method == "denoise":
            enhanced = image.copy()
            for _ in range(int(request.strength)):
                enhanced = enhanced.filter(ImageFilter.MedianFilter(size=3))
            enhanced = enhanced.filter(ImageFilter.SMOOTH)
        
        elif request.method == "upscale":
            scale = int(request.strength)
            new_size = (image.width * scale, image.height * scale)
            enhanced = image.resize(new_size, Image.Resampling.LANCZOS)
            enhancer = ImageEnhance.Sharpness(enhanced)
            enhanced = enhancer.enhance(1.5)
        
        elif request.method == "enhance":
            enhanced = image.copy()
            contrast_enh = ImageEnhance.Contrast(enhanced)
            enhanced = contrast_enh.enhance(1.0 + (request.strength * 0.3))
            color_enh = ImageEnhance.Color(enhanced)
            enhanced = color_enh.enhance(1.0 + (request.strength * 0.2))
            enhanced = enhanced.filter(ImageFilter.SHARPEN)
        
        else:
            raise HTTPException(status_code=400, detail="Unknown method")
        
        buffered = io.BytesIO()
        enhanced.save(buffered, format="PNG")
        enhanced_base64 = base64.b64encode(buffered.getvalue()).decode()
        
        logger.info(f"Image enhanced ({request.method})")
        return {
            "enhanced_image": enhanced_base64,
            "method": request.method,
            "strength": request.strength,
            "timestamp": datetime.now().isoformat()
        }
    
    except Exception as e:
        logger.error(f"Enhancement error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/")
async def root():
    return {"message": "AI Image API Server", "version": "1.0.0"}

if __name__ == "__main__":
    import uvicorn
    if not STABILITY_API_KEY:
        logger.warning("STABILITY_API_KEY not set in .env")
    logger.info("Starting server on http://localhost:8000")
    uvicorn.run(app, host="0.0.0.0", port=8000, log_level="info")

