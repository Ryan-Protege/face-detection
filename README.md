# 🎭 Face Emotion Detection

A beautiful, real-time face emotion detection web application powered by deep learning. Upload an image or use your webcam to detect emotions with confidence levels across seven different emotional states.

![Python](https://img.shields.io/badge/Python-3.11-blue)
![FastAPI](https://img.shields.io/badge/FastAPI-0.121-green)
![TensorFlow](https://img.shields.io/badge/TensorFlow-2.20-orange)

## ✨ Features

- 🎨 **Beautiful Gradient UI** - Modern purple gradient design with smooth animations
- 📸 **Webcam Support** - Capture photos directly from your camera
- 📁 **Image Upload** - Upload existing photos for analysis
- 🧠 **AI-Powered Detection** - Uses pre-trained mini_XCEPTION model trained on FER2013 dataset
- 📊 **Detailed Confidence Levels** - Shows probability scores for all 7 emotions
- 🎯 **Smart Face Detection** - Automatically detects and analyzes the primary face
- ⚡ **Fast Processing** - Real-time emotion analysis with optimized model loading

## 🎭 Detectable Emotions

The model can detect seven different emotional states:
- 😠 Angry
- 🤢 Disgust
- 😨 Fear
- 😊 Happy
- 😢 Sad
- 😮 Surprise
- 😐 Neutral

## 🚀 Quick Start

### Prerequisites

- Python 3.11 or higher
- pip (Python package manager)

### Installation

1. **Clone or download this repository**

2. **Install required packages:**
```bash
pip install fastapi uvicorn python-multipart tensorflow opencv-python-headless pillow numpy
```

3. **Run the server:**
```bash
uvicorn main:app --host 0.0.0.0 --port 5000
```

4. **Open your browser and visit:**
```
http://localhost:5000
```

That's it! The application should now be running.

## 📁 Project Structure

```
face-emotion-detection/
├── main.py                          # FastAPI backend server
├── static/
│   ├── index.html                   # Main webpage
│   ├── style.css                    # Styling and animations
│   └── script.js                    # Frontend logic
├── attached_assets/
│   └── fer2013_mini_XCEPTION.hdf5  # Pre-trained emotion detection model
├── README.md                        # This file
└── pyproject.toml                   # Python dependencies
```

## 🛠️ How It Works

### Technology Stack

**Backend:**
- **FastAPI** - Modern web framework for building APIs
- **TensorFlow/Keras** - Deep learning framework for model inference
- **OpenCV** - Computer vision library for face detection
- **NumPy** - Array operations for image processing

**Frontend:**
- **Vanilla JavaScript** - No frameworks, pure JS for simplicity
- **HTML5 Canvas** - For webcam capture
- **CSS3** - Beautiful gradient animations

### Processing Pipeline

1. **Image Upload/Capture** - User provides an image via upload or webcam
2. **Face Detection** - OpenCV's Haar Cascade locates faces in the image
3. **Preprocessing** - Face is extracted, converted to grayscale, and resized to 64×64
4. **Emotion Classification** - mini_XCEPTION model predicts emotion probabilities
5. **Results Display** - Shows primary emotion and confidence levels for all emotions

## 🎯 Usage

### Upload an Image
1. Click the "📁 Upload Image" button
2. Select a photo containing a face
3. View the detected emotion with confidence levels

### Use Webcam
1. Click the "📷 Use Webcam" button
2. Allow camera access when prompted
3. Click "📸 Capture Photo" when ready
4. View your emotion analysis instantly

## 🔧 Configuration

### Change Server Port

Edit the port in `main.py` or run:
```bash
uvicorn main:app --host 0.0.0.0 --port 8000
```

### Adjust Face Detection Sensitivity

In `main.py`, modify the `detectMultiScale` parameters:
```python
faces = face_cascade.detectMultiScale(
    gray, 
    scaleFactor=1.2,    # Increase for stricter detection
    minNeighbors=8,     # Higher = fewer false positives
    minSize=(60, 60)    # Minimum face size in pixels
)
```

## 🧠 Model Information

**Model:** mini_XCEPTION  
**Architecture:** Lightweight CNN optimized for emotion detection  
**Dataset:** FER2013 (Facial Expression Recognition 2013)  
**Input:** 64×64 grayscale images  
**Output:** 7-class probability distribution  

The model is loaded once at startup for optimal performance.

## 📊 API Endpoints

### `GET /`
Returns the main HTML interface

### `POST /detect`
Accepts an image file and returns emotion detection results

**Request:**
- Method: POST
- Content-Type: multipart/form-data
- Body: Image file

**Response:**
```json
{
  "success": true,
  "faces_detected": 1,
  "results": [{
    "emotion": "Happy",
    "confidence": 0.92,
    "all_emotions": {
      "Angry": 0.01,
      "Disgust": 0.00,
      "Fear": 0.02,
      "Happy": 0.92,
      "Sad": 0.01,
      "Surprise": 0.03,
      "Neutral": 0.01
    }
  }],
  "annotated_image": "data:image/jpeg;base64,..."
}
```

## 🐛 Troubleshooting

**Problem:** Server won't start
- Check if port 5000 is already in use
- Try a different port: `uvicorn main:app --port 8000`

**Problem:** "No face detected" on clear face photos
- Ensure good lighting in the photo
- Try a frontal face angle
- Check that the face is at least 60×60 pixels

**Problem:** Slow loading
- Model loading takes 10-20 seconds on first startup (normal)
- Subsequent requests are fast

**Problem:** Module not found errors
- Reinstall dependencies: `pip install -r requirements.txt`

## 📝 Notes

- The application processes only the **largest detected face** in each image
- Face detection uses OpenCV's Haar Cascade (classical computer vision)
- Emotion detection uses deep learning (mini_XCEPTION model)
- All processing happens server-side
- No data is stored - completely stateless

## 🚀 Deployment

To deploy this application to production:

1. Set appropriate CORS origins in `main.py`
2. Use a production ASGI server (Uvicorn with workers)
3. Consider using HTTPS for webcam access
4. Optimize model loading for your hosting environment

## 📄 License

This project uses a pre-trained model from the FER2013 dataset. Please ensure compliance with the dataset's terms of use.

## 🙏 Acknowledgments

- FER2013 dataset creators
- mini_XCEPTION architecture developers
- FastAPI framework
- TensorFlow/Keras team

---

**Built with ❤️ using FastAPI and TensorFlow**

## 🗂️ Git repository setup

Quick commands to create a local git repo and push to GitHub.

1) Initialize locally, make first commit:
```bash
cd c:\Users\HP\Downloads\FaceDetectSite
git init
git add .
git commit -m "Initial project import"
```

2) Create a remote repository and push:

- Option A — using GitHub CLI (recommended):
```bash
# installs and auth required: https://cli.github.com/
gh repo create <your-username>/<repo-name> --public --source=. --push
```

- Option B — via GitHub website:
  - Create a new empty repo on github.com
  - Then run:
```bash
git remote add origin https://github.com/<your-username>/<repo-name>.git
git branch -M main
git push -u origin main
```

Notes:
- If you want a different default branch name, replace main accordingly.
- Use the included init_repo.sh script to automate local init + optional gh-based remote creation (see below).
