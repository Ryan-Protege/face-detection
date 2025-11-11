const fileInput = document.getElementById('fileInput');
const webcamBtn = document.getElementById('webcamBtn');
const webcamSection = document.getElementById('webcamSection');
const webcam = document.getElementById('webcam');
const captureBtn = document.getElementById('captureBtn');
const stopWebcamBtn = document.getElementById('stopWebcamBtn');
const canvas = document.getElementById('canvas');
const loadingSection = document.getElementById('loadingSection');
const resultsSection = document.getElementById('resultsSection');
const resultImage = document.getElementById('resultImage');
const facesInfo = document.getElementById('facesInfo');
const emotionDetails = document.getElementById('emotionDetails');

let stream = null;

fileInput.addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (file) {
        await processImage(file);
    }
});

webcamBtn.addEventListener('click', async () => {
    try {
        stream = await navigator.mediaDevices.getUserMedia({ 
            video: { facingMode: 'user' } 
        });
        webcam.srcObject = stream;
        webcamSection.style.display = 'block';
        resultsSection.style.display = 'none';
    } catch (err) {
        alert('Unable to access webcam. Please ensure you have given permission.');
        console.error('Webcam error:', err);
    }
});

stopWebcamBtn.addEventListener('click', () => {
    if (stream) {
        stream.getTracks().forEach(track => track.stop());
        webcamSection.style.display = 'none';
    }
});

captureBtn.addEventListener('click', async () => {
    canvas.width = webcam.videoWidth;
    canvas.height = webcam.videoHeight;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(webcam, 0, 0);
    
    canvas.toBlob(async (blob) => {
        const file = new File([blob], 'webcam-capture.jpg', { type: 'image/jpeg' });
        await processImage(file);
        
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            webcamSection.style.display = 'none';
        }
    }, 'image/jpeg');
});

async function processImage(file) {
    loadingSection.style.display = 'block';
    resultsSection.style.display = 'none';

    const formData = new FormData();
    formData.append('file', file);

    try {
        const response = await fetch('/detect', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (data.success) {
            displayResults(data);
        } else {
            alert('Error processing image. Please try again.');
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error connecting to server. Please try again.');
    } finally {
        loadingSection.style.display = 'none';
    }
}

function displayResults(data) {
    if (data.annotated_image) {
        resultImage.src = data.annotated_image;
    }
    
    if (data.faces_detected === 0) {
        facesInfo.innerHTML = `
            <div style="background: linear-gradient(135deg, #f5576c 0%, #f093fb 100%);">
                No Face Detected
            </div>
        `;
        emotionDetails.innerHTML = `<div class="face-card"><p style="text-align: center; color: #666; font-size: 1.1rem;">
            ${data.message || 'No faces detected in the image. Please try another image with a clear frontal face.'}
        </p></div>`;
        resultsSection.style.display = 'block';
        return;
    }
    
    facesInfo.innerHTML = `
        <div>Detected Face - Analyzing Primary Emotion</div>
    `;

    emotionDetails.innerHTML = '';

    if (true) {
        data.results.forEach((result, index) => {
            const faceCard = document.createElement('div');
            faceCard.className = 'face-card';

            const emotionsHTML = Object.entries(result.all_emotions)
                .sort((a, b) => b[1] - a[1])
                .map(([emotion, confidence]) => `
                    <div class="emotion-bar">
                        <div class="emotion-label">
                            <span>${emotion}</span>
                            <span>${(confidence * 100).toFixed(1)}%</span>
                        </div>
                        <div class="bar-container">
                            <div class="bar-fill" style="width: ${confidence * 100}%"></div>
                        </div>
                    </div>
                `).join('');

            faceCard.innerHTML = `
                <div class="primary-emotion">
                    <div class="emotion-name">${result.emotion}</div>
                    <div class="confidence">${(result.confidence * 100).toFixed(1)}% Confidence</div>
                </div>
                <div class="all-emotions">
                    <h4>All Emotion Probabilities:</h4>
                    ${emotionsHTML}
                </div>
            `;

            emotionDetails.appendChild(faceCard);
        });
    }

    resultsSection.style.display = 'block';
    resultsSection.scrollIntoView({ behavior: 'smooth' });
}
