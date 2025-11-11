# Face Emotion Detection

## Overview

This is a real-time face emotion detection web application that uses deep learning to identify and classify human emotions from images. The application allows users to upload images or capture photos directly from their webcam, then analyzes detected faces to determine their emotional state across seven categories: Angry, Disgust, Fear, Happy, Sad, Surprise, and Neutral.

The system is built as a single-page web application with a Python backend that performs the AI inference and a vanilla JavaScript frontend that handles user interactions.

## Recent Changes

**November 11, 2025** - Initial implementation completed
- Built complete FastAPI backend with emotion detection endpoint
- Created beautiful, responsive frontend with gradient design
- Integrated fer2013_mini_XCEPTION model with proper error handling
- Added webcam capture and image upload functionality
- Implemented confidence level display for all emotions
- Fixed model loading compatibility (compile=False for legacy model)
- Improved error handling to preserve HTTPException status codes
- Cleaned up unused dependencies

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack**: Vanilla JavaScript, HTML5, CSS3

**Design Pattern**: Single-page application (SPA) with no frameworks

The frontend uses native browser APIs for media capture and file handling. Key architectural decisions:

- **WebRTC for Webcam Access**: Uses `navigator.mediaDevices.getUserMedia()` to capture video stream directly in the browser, eliminating the need for third-party camera libraries
- **Canvas API for Image Processing**: HTML5 Canvas converts webcam frames to blobs for backend transmission
- **Async/Await Pattern**: All API interactions use modern async/await for cleaner asynchronous code handling
- **Client-Side Image Preview**: Images are displayed immediately in the UI before backend processing completes, improving perceived performance

**Pros**: Lightweight, no build process required, fast loading times, easy to debug
**Cons**: No component reusability, manual DOM manipulation can become complex as features grow

### Backend Architecture

**Technology Stack**: FastAPI, TensorFlow/Keras, OpenCV

**Design Pattern**: RESTful API with model-as-a-service

The backend serves both the web interface and the machine learning inference endpoint:

- **FastAPI Framework**: Chosen for its high performance, automatic API documentation, and native async support
  - **Alternative Considered**: Flask - rejected due to lack of native async and slower performance
  - **Pros**: Fast, type hints, auto-generated docs, async native
  - **Cons**: Less mature ecosystem than Flask

- **Pre-trained Model Loading**: The emotion detection model (mini_XCEPTION architecture) is loaded once at application startup rather than per-request
  - **Problem Addressed**: Model loading is expensive (~1-2 seconds), doing it per request would create unacceptable latency
  - **Solution**: Load model globally during FastAPI startup event
  - **Pros**: Fast inference, consistent response times
  - **Cons**: Increased memory footprint, server restart required for model updates

- **OpenCV Haar Cascade for Face Detection**: Uses classical computer vision (Haar Cascade) for face detection before emotion classification
  - **Problem Addressed**: Need to locate faces in arbitrary images before classifying emotions
  - **Solution**: Haar Cascade pre-trained classifier included with OpenCV
  - **Alternative Considered**: Deep learning-based detectors (MTCNN, RetinaFace) - rejected due to complexity and resource requirements
  - **Pros**: Fast, lightweight, no additional model files needed
  - **Cons**: Less accurate than modern deep learning detectors, struggles with non-frontal faces

- **Image Processing Pipeline**: 
  1. Receive uploaded image as multipart form data
  2. Convert to numpy array using OpenCV
  3. Detect faces using Haar Cascade
  4. Extract and preprocess face regions (grayscale, resize to 64x64)
  5. Run emotion classification on each detected face
  6. Return results as JSON

### CORS Configuration

**Problem Addressed**: Browser security prevents frontend from calling backend API when served from different origins

**Solution**: CORS middleware configured to allow all origins (`allow_origins=["*"]`)

**Security Note**: This is appropriate for development but should be restricted to specific domains in production

### Static File Serving

FastAPI serves static assets (HTML, CSS, JavaScript) directly from the `/static` directory. The root path (`/`) returns the main HTML file.

**Alternative Considered**: Separate static file server (nginx, CDN) - appropriate for production but unnecessary complexity for this application's scale

**Pros**: Simple deployment, single server to manage
**Cons**: Not optimized for high-traffic static asset delivery

## External Dependencies

### Machine Learning Libraries

- **TensorFlow/Keras**: Deep learning framework for running the emotion classification model
  - Model: mini_XCEPTION architecture trained on FER2013 dataset
  - Input: 64x64 grayscale face images
  - Output: 7-class probability distribution over emotion categories

- **OpenCV (cv2)**: Computer vision library for image processing and face detection
  - Used for: Image decoding, face detection (Haar Cascade), image preprocessing, format conversions
  - Cascade file: `haarcascade_frontalface_default.xml` (bundled with OpenCV)

### Web Framework

- **FastAPI**: Modern Python web framework
  - Handles HTTP routing, request/response processing, middleware
  - Provides automatic API documentation at `/docs`

### Python Standard Libraries

- **NumPy**: Array operations for image data manipulation
- **Base64**: Encoding images for JSON responses (if implemented in full code)

### Pre-trained Assets

- **Model File**: `attached_assets/fer2013_mini_XCEPTION.00-0.47_1762825373043.hdf5`
  - Architecture: mini_XCEPTION (lightweight CNN)
  - Dataset: FER2013 (facial emotion recognition dataset)
  - Format: Keras HDF5 saved model

### Browser APIs (Frontend)

- **MediaDevices API**: Webcam access
- **Canvas API**: Image capture and manipulation
- **Fetch API**: HTTP requests to backend
- **FileReader API**: Local file handling

### No Database

This application does not use a database. All processing is stateless - images are processed in-memory and results are returned immediately without persistence.

**Rationale**: The application is designed for real-time inference with no need to store user data, images, or results. Adding a database would introduce unnecessary complexity and privacy concerns.