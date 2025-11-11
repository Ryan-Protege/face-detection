from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.responses import JSONResponse, HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
import tensorflow as tf
from tensorflow import keras
import numpy as np
import cv2
import base64

app = FastAPI(title="Face Emotion Detection")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

emotion_labels = ['Angry', 'Disgust', 'Fear', 'Happy', 'Sad', 'Surprise', 'Neutral']

model = None
face_cascade = None

def load_model():
    global model, face_cascade
    try:
        model = keras.models.load_model('attached_assets/fer2013_mini_XCEPTION.00-0.47_1762825373043.hdf5', compile=False)
        face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
        print("Model and face cascade loaded successfully!")
    except Exception as e:
        print(f"Error loading model: {e}")
        raise e

@app.on_event("startup")
async def startup_event():
    load_model()

@app.get("/", response_class=HTMLResponse)
async def read_root():
    with open("static/index.html", "r", encoding="utf-8") as f:
        return f.read()

@app.post("/detect")
async def detect_emotion(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        nparr = np.frombuffer(contents, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        if img is None:
            raise HTTPException(status_code=400, detail="Invalid image file")
        
        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        faces = face_cascade.detectMultiScale(
            gray, 
            scaleFactor=1.2, 
            minNeighbors=8, 
            minSize=(60, 60),
            flags=cv2.CASCADE_SCALE_IMAGE
        )
        
        if len(faces) == 0:
            return JSONResponse({
                "success": True,
                "faces_detected": 0,
                "results": [],
                "message": "No face detected in the image. Please try with a clear frontal face photo.",
                "annotated_image": None
            })
        
        faces_list = [(x, y, w, h, w*h) for (x, y, w, h) in faces]
        faces_list.sort(key=lambda f: f[4], reverse=True)
        x, y, w, h, _ = faces_list[0]
        
        results = []
        
        if True:
            face_roi = gray[y:y+h, x:x+w]
            face_roi = cv2.resize(face_roi, (64, 64))
            face_roi = face_roi.astype('float32') / 255.0
            face_roi = np.expand_dims(face_roi, axis=0)
            face_roi = np.expand_dims(face_roi, axis=-1)
            
            predictions = model.predict(face_roi, verbose=0)
            emotion_idx = np.argmax(predictions[0])
            confidence = float(predictions[0][emotion_idx])
            
            cv2.rectangle(img, (x, y), (x+w, y+h), (0, 255, 0), 2)
            
            emotion = emotion_labels[emotion_idx]
            label = f"{emotion}: {confidence*100:.1f}%"
            cv2.putText(img, label, (x, y-10), cv2.FONT_HERSHEY_SIMPLEX, 0.9, (0, 255, 0), 2)
            
            emotion_probs = {emotion_labels[i]: float(predictions[0][i]) for i in range(len(emotion_labels))}
            
            results.append({
                "emotion": emotion,
                "confidence": confidence,
                "all_emotions": emotion_probs,
                "bbox": {"x": int(x), "y": int(y), "width": int(w), "height": int(h)}
            })
        
        _, buffer = cv2.imencode('.jpg', img)
        img_base64 = base64.b64encode(buffer).decode('utf-8')
        
        return JSONResponse({
            "success": True,
            "faces_detected": len(results),
            "results": results,
            "annotated_image": f"data:image/jpeg;base64,{img_base64}"
        })
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

app.mount("/static", StaticFiles(directory="static"), name="static")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=5000)
