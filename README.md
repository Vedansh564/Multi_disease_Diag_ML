# Multi-Modal AI Medical Diagnosis System

A full-stack collaborative medical diagnosis application that uses simulated ML models to diagnose three distinct medical conditions from images.

## System Architecture

### Frontend (React + TypeScript + Tailwind CSS)
- Single-page application with mobile-first design
- Real-time audit log using Firebase Firestore
- Disease selector and file upload interface
- Dynamic display of diagnosis results and visual heatmaps

### Backend (Python FastAPI)
- Multi-disease prediction endpoint
- Simulated TensorFlow/Keras CNN models
- Generates diagnosis, confidence scores, and visual explanation maps
- Supports three diagnosis types:
  - Chest X-Ray (Pneumonia Detection)
  - Fundus Image (Diabetic Retinopathy Detection)
  - Skin Image (Melanoma Detection)

### Database (Firebase Firestore)
- Real-time audit logging
- Persistent storage of all predictions
- Live updates across all users

## Setup Instructions

### 1. Firebase Configuration

1. Create a Firebase project at [Firebase Console](https://console.firebase.google.com/)
2. Enable Anonymous Authentication:
   - Go to Authentication > Sign-in method
   - Enable "Anonymous" provider
3. Create a Firestore Database:
   - Go to Firestore Database
   - Click "Create database"
   - Start in production mode
   - Choose your region
4. Set Firestore Rules (for public audit log):
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /audit_logs/{document=**} {
         allow read, write: if true;
       }
     }
   }
   ```
5. Get your Firebase config:
   - Go to Project Settings > General
   - Scroll to "Your apps" and add a web app
   - Copy the config values

6. Create a `.env` file in the project root:
   ```bash
   cp .env.example .env
   ```

7. Fill in your Firebase credentials in `.env`

### 2. Python Backend Setup

1. Install Python dependencies:
   ```bash
   pip install -r requirements.txt
   ```

2. Start the FastAPI server:
   ```bash
   python app.py
   ```

   The backend will run on `http://localhost:8000`

### 3. Frontend Setup

1. Install Node dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

   The frontend will run on `http://localhost:5173`

## Usage

1. Open your browser and navigate to `http://localhost:5173`
2. Select a diagnosis type from the three options:
   - Chest X-Ray
   - Fundus Image
   - Skin Image
3. Upload a medical image
4. Click "Analyze Image" to get a diagnosis
5. View the results including:
   - Diagnosis result
   - Confidence score
   - Visual explanation heatmap
6. Check the Real-Time Audit Log on the right side to see all predictions across all users

## API Endpoints

### POST /predict/image
Accepts an image file and diagnosis type, returns prediction results.

**Request:**
- `file`: Image file (multipart/form-data)
- `diagnosis_type`: One of `chest_xray`, `fundus`, `skin`

**Response:**
```json
{
  "diagnosis": "Pneumonia Detected - Moderate",
  "confidence": 0.87,
  "heatmap": "data:image/png;base64,...",
  "model_type": "chest_xray"
}
```

### GET /
Returns API information and supported diagnosis types.

### GET /health
Health check endpoint.

## Project Structure

```
├── app.py                  # FastAPI backend with ML simulation
├── requirements.txt        # Python dependencies
├── src/
│   ├── DiagnosisApp.tsx   # Main React component
│   ├── firebase.ts        # Firebase configuration
│   ├── App.tsx            # App entry point
│   └── main.tsx           # React DOM entry
├── .env.example           # Environment variables template
└── README.md              # This file
```

## Technologies Used

- **Frontend:** React 18, TypeScript, Tailwind CSS, Lucide React (icons)
- **Backend:** FastAPI, TensorFlow/Keras, Pillow, NumPy
- **Database:** Firebase Firestore
- **Build Tool:** Vite

## Notes

- The ML models are simulated and generate random predictions for demonstration purposes
- All predictions are logged to Firebase Firestore for real-time audit tracking
- The system supports anonymous authentication for ease of use
- Visual heatmaps are procedurally generated to simulate model explanation outputs















# Multi-Modal AI Medical Diagnosis System

## Project Overview

This is a full-stack collaborative medical diagnosis application that demonstrates how multiple specialized roles work together to build a production-grade AI-powered healthcare system. The application allows users to upload medical images and receive AI-powered diagnoses with visual explanations, while maintaining a real-time audit log of all predictions.

**Core Objective:** Create a single-page application (SPA) that handles three distinct medical diagnoses through collaborative ML inference, integrated with a persistent audit system.

## What This System Does

### User Perspective

1. **Select Diagnosis Type** - Choose from three medical imaging modalities:
   - Chest X-Ray for pneumonia detection
   - Fundus images for diabetic retinopathy detection
   - Skin images for melanoma detection

2. **Upload Medical Image** - Select an image file from your device

3. **Get Instant Diagnosis** - Receive:
   - A diagnosis result (e.g., "Pneumonia Detected - Moderate")
   - A confidence score (70-99%)
   - A visual explanation heatmap showing where the AI focused

4. **View Audit History** - See a live-updating list of the last 5 predictions made by any user in the system, including diagnosis type, confidence, timestamp, and user ID

### System Perspective

The application orchestrates three specialized components working together:

```
User Browser
    ↓
React Frontend (DiagnosisApp.tsx)
    ├─→ Handles UI, image selection, file upload
    ├─→ Sends request to backend API
    ├─→ Displays results and heatmaps
    └─→ Logs predictions to Firebase
    ↓
FastAPI Backend (app.py)
    ├─→ Receives image and diagnosis type
    ├─→ Loads appropriate simulated ML model
    ├─→ Generates diagnosis and confidence score
    ├─→ Creates visual explanation heatmap
    └─→ Returns JSON response
    ↓
Firebase Firestore (Database)
    ├─→ Stores audit logs
    ├─→ Provides real-time updates to all clients
    └─→ Maintains prediction history
```

## Technology Stack

### Frontend Layer
- **React 18** - UI framework with hooks for state management
- **TypeScript** - Type-safe JavaScript
- **Tailwind CSS** - Utility-first styling for responsive design
- **Lucide React** - Beautiful, consistent icons
- **Vite** - Lightning-fast build tool and dev server
- **Firebase SDK** - Client-side database and auth integration

### Backend Layer
- **FastAPI** - Modern, fast Python web framework
- **TensorFlow/Keras** - ML framework (for model structure only)
- **Pillow** - Image processing and manipulation
- **NumPy** - Numerical operations
- **Uvicorn** - ASGI web server

### Database Layer
- **Firebase Firestore** - Real-time NoSQL document database
- **Firebase Authentication** - Anonymous user authentication

## How It Works: Detailed Data Flow

### Step 1: User Selects Diagnosis Type
- Frontend shows three diagnosis options with icons
- User clicks one (e.g., "Chest X-Ray")
- Selection updates React state

### Step 2: Image Upload
- User selects an image file
- Frontend validates it's a valid image format
- Image is displayed as preview
- File stored in React component state

### Step 3: Prediction Request
```typescript
// Frontend creates FormData with image and diagnosis type
const formData = new FormData();
formData.append('file', selectedFile);
formData.append('diagnosis_type', diagnosisType);

// Sends POST request to backend
const response = await fetch('http://localhost:8000/predict/image', {
  method: 'POST',
  body: formData,
});
```

### Step 4: Backend Processing
```python
@app.post("/predict/image")
async def predict_image(file: UploadFile, diagnosis_type: str):
    # 1. Validates image format
    # 2. Loads appropriate model:
    #    - chest_xray → 4-layer CNN for pneumonia
    #    - fundus → 5-layer CNN for retinopathy
    #    - skin → 5-layer CNN for melanoma
    # 3. Randomly generates diagnosis (simulated)
    # 4. Generates confidence score (0.70-0.99)
    # 5. Creates visual heatmap (colored array)
    # 6. Returns JSON with all results
```

### Step 5: Diagnosis Results Display
Frontend receives:
```json
{
  "diagnosis": "Pneumonia Detected - Moderate",
  "confidence": 0.87,
  "heatmap": "data:image/png;base64,...",
  "model_type": "chest_xray"
}
```

Results displayed with:
- Large diagnosis text
- Confidence badge
- Base64-encoded heatmap image

### Step 6: Audit Logging
```javascript
// Frontend immediately logs to Firebase Firestore
await addDoc(collection(db, 'audit_logs'), {
  userId: auth.currentUser?.uid,           // Anonymous user ID
  diagnosis: data.diagnosis,                // Diagnosis result
  confidence: data.confidence,              // Confidence score
  diagnosisType: diagnosisType,            // Type of diagnosis
  timestamp: new Date().toISOString(),      // When it happened
});
```

### Step 7: Real-Time Audit Log
```javascript
// Frontend listens for changes to audit_logs collection
const q = query(
  collection(db, 'audit_logs'),
  orderBy('timestamp', 'desc'),
  limit(5)
);

// Auto-updates when new predictions are added
onSnapshot(q, (snapshot) => {
  // Updates UI with latest 5 predictions
});
```

## Project Structure

```
project/
├── src/
│   ├── App.tsx                    # Entry component
│   ├── DiagnosisApp.tsx          # Main application component
│   ├── firebase.ts               # Firebase configuration and setup
│   ├── main.tsx                  # React DOM entry point
│   ├── index.css                 # Global styles
│   └── vite-env.d.ts             # Vite type definitions
│
├── app.py                        # FastAPI backend server
├── requirements.txt              # Python dependencies
│
├── public/
│   └── vite.svg                  # Favicon
│
├── vite.config.ts               # Vite configuration
├── tailwind.config.js           # Tailwind CSS configuration
├── tsconfig.json                # TypeScript configuration
├── package.json                 # Node dependencies
├── .env                         # Firebase credentials (create this)
├── .env.example                 # Environment template
└── README.md                    # This file
```

## Collaborative Roles

This system demonstrates how different specialists collaborate:

### 1. Frontend Engineer (React Developer)
**Responsibility:** `src/DiagnosisApp.tsx`
- Builds user interface with image upload
- Manages client-side state (loading, errors, preview)
- Displays diagnosis results and heatmaps
- Integrates Firebase for audit logging
- Creates responsive, accessible UI

### 2. ML Engineer (TensorFlow/Keras)
**Responsibility:** Model structures in `app.py`
- Designs three separate CNN model architectures
- One model per diagnosis type (chest, fundus, skin)
- Simulates realistic predictions
- Ensures model outputs are medically plausible

### 3. Backend Engineer (FastAPI)
**Responsibility:** API routes in `app.py`
- Implements `/predict/image` endpoint
- Handles file uploads securely
- Validates inputs (image format, diagnosis type)
- Coordinates between frontend and ML logic
- Returns structured JSON responses

### 4. Data/Audit Engineer (Firestore)
**Responsibility:** Firestore integration in `DiagnosisApp.tsx`
- Sets up Firebase authentication
- Creates `audit_logs` collection
- Logs every prediction event with metadata
- Implements real-time listening
- Displays live audit history

## Setup Instructions

### Prerequisites
- Python 3.8+
- Node.js 16+
- npm or yarn
- A Firebase project account

### Step 1: Firebase Setup (Critical!)

1. **Create Firebase Project**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Click "Add project"
   - Follow setup wizard

2. **Enable Anonymous Auth**
   - Navigate to "Authentication" → "Sign-in method"
   - Click "Anonymous"
   - Enable it

3. **Create Firestore Database**
   - Go to "Firestore Database"
   - Click "Create database"
   - Select "Start in production mode"
   - Choose your region

4. **Set Firestore Security Rules**
   - In Firestore, go to "Rules"
   - Replace with:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /audit_logs/{document=**} {
         allow read, write: if true;
       }
     }
   }
   ```

5. **Get Firebase Config**
   - Go to "Project Settings" (gear icon)
   - Scroll to "Your apps"
   - Click "Add app" → "Web"
   - Copy the config object

### Step 2: Configure Environment Variables

```bash
# Copy the example file
cp .env.example .env

# Edit .env and add your Firebase credentials
# Your values from Firebase console:
VITE_FIREBASE_API_KEY=<your_api_key>
VITE_FIREBASE_AUTH_DOMAIN=<your_project>.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=<your_project_id>
VITE_FIREBASE_STORAGE_BUCKET=<your_bucket>.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=<your_sender_id>
VITE_FIREBASE_APP_ID=<your_app_id>
```

### Step 3: Install Python Dependencies

```bash
# Create virtual environment (recommended)
python -m venv venv

# Activate it
# On macOS/Linux:
source venv/bin/activate
# On Windows:
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

### Step 4: Start the Backend

```bash
python app.py
```

Expected output:
```
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
```

Test the backend at: http://localhost:8000

### Step 5: Install Frontend Dependencies

```bash
npm install
```

### Step 6: Start the Frontend

```bash
npm run dev
```

Expected output:
```
  VITE v5.4.8  ready in 340 ms

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

Visit http://localhost:5173 in your browser

## Using the System

### Basic Workflow

1. **Choose Diagnosis Type**
   - Click one of the three diagnosis option buttons
   - Visual feedback shows selection

2. **Upload Image**
   - Click the upload area or drag-and-drop
   - Image preview appears
   - Supported formats: PNG, JPG, JPEG (up to 10MB)

3. **Analyze**
   - Click "Analyze Image" button
   - Loading spinner shows processing
   - Results appear with diagnosis and confidence

4. **View Results**
   - Diagnosis text and confidence badge
   - Visual heatmap showing AI focus areas
   - Explanation of heatmap colors

5. **Check Audit Log**
   - Real-time log on right side updates automatically
   - Shows user ID, diagnosis, and timestamp
   - Displays last 5 predictions system-wide

### Example Predictions

**Chest X-Ray:**
- "Normal - No Pneumonia Detected" (70-99% confidence)
- "Pneumonia Detected - Mild" (70-99% confidence)
- "Pneumonia Detected - Severe" (70-99% confidence)

**Fundus Image:**
- "No Diabetic Retinopathy"
- "Mild Diabetic Retinopathy"
- "Proliferative Diabetic Retinopathy"

**Skin Image:**
- "Benign Lesion - No Melanoma"
- "Suspicious Lesion - Biopsy Recommended"
- "Melanoma Detected - Immediate Consultation Required"

## API Reference

### POST /predict/image

Endpoint for medical image diagnosis

**URL:** `http://localhost:8000/predict/image`

**Method:** POST

**Request Body (multipart/form-data):**
- `file` - Image file (PNG, JPG, JPEG)
- `diagnosis_type` - One of: `chest_xray`, `fundus`, `skin`

**cURL Example:**
```bash
curl -X POST "http://localhost:8000/predict/image" \
  -F "file=@path/to/image.jpg" \
  -F "diagnosis_type=chest_xray"
```

**Response (200 OK):**
```json
{
  "diagnosis": "Pneumonia Detected - Moderate",
  "confidence": 0.87,
  "heatmap": "data:image/png;base64,iVBORw0KGgoAAAANS...",
  "model_type": "chest_xray"
}
```

**Error Response (400 Bad Request):**
```json
{
  "detail": "Invalid diagnosis type. Must be one of: chest_xray, fundus, skin"
}
```

### GET /

Returns API information

**Response:**
```json
{
  "message": "Multi-Disease ML Diagnosis System API",
  "version": "1.0.0",
  "supported_diagnoses": [
    "chest_xray - Pneumonia Detection",
    "fundus - Diabetic Retinopathy Detection",
    "skin - Melanoma Detection"
  ]
}
```

### GET /health

Health check endpoint

**Response:**
```json
{
  "status": "healthy"
}
```

## Database Schema

### Firestore Collection: `audit_logs`

Each document stores one prediction event:

```javascript
{
  userId: "aH2kL9mP3qR5sT8u",        // Anonymous user ID
  diagnosis: "Pneumonia Detected - Moderate",
  confidence: 0.87,
  diagnosisType: "chest_xray",       // or "fundus", "skin"
  timestamp: "2024-01-15T14:32:45.123Z"
}
```

**Document ID:** Auto-generated by Firestore
**Real-time Updates:** Yes - all clients see new entries instantly
**Retention:** Indefinite (you can add TTL if needed)

## Features Explained

### 1. Disease Selector
- Three distinct diagnosis modes
- Clear visual indicators (icons and colors)
- One must be selected before uploading
- Prevents accidental misclassification

### 2. Image Upload
- Drag-and-drop support
- File validation (must be image)
- Size limit (10MB max)
- Live preview before submission
- Reset button to clear selection

### 3. ML Simulation
- Three separate model architectures
- Random diagnosis generation (realistic outcomes per type)
- Confidence scores between 70-99%
- Procedurally generated heatmaps with focus areas

### 4. Real-time Audit Log
- Firestore `onSnapshot` listener
- Updates instantly across all users
- Shows 5 most recent predictions
- Includes user ID, diagnosis, confidence, timestamp
- Scrollable panel for older entries

### 5. Visual Heatmaps
- Base64-encoded PNG images
- Red areas = high attention (AI focus)
- Blue areas = low attention
- Simulates real model explanation outputs

### 6. Error Handling
- File format validation
- Backend error messaging
- Network error recovery
- User-friendly error messages

## Key Design Decisions

### Why Anonymous Auth?
- Reduces setup complexity
- Suitable for demo/testing
- Users identified by Firebase UID in audit logs
- Easy to upgrade to email/password later

### Why Firestore?
- Real-time updates across clients
- No server-side session management needed
- Automatic scaling
- Simple security rules for public audit log

### Why Simulated ML?
- No dependency on external APIs (AWS, Azure, Google)
- Demonstrates ML model architecture
- Fast, deterministic results
- Easy to replace with real models later

### Why Three Models?
- Different architectures per task (different output layers)
- Shows specialization concept
- Realistic medical imaging scenarios
- Demonstrates role separation

## Troubleshooting

### Backend won't start
```bash
# Check if port 8000 is in use
lsof -i :8000

# Use different port
python app.py --port 8001
```

### Firebase connection fails
- Verify `.env` file exists and is correct
- Check Firebase project credentials
- Ensure Anonymous auth is enabled
- Check Firestore security rules

### Images won't upload
- Check file format (PNG, JPG, JPEG)
- Verify file size < 10MB
- Ensure backend is running on port 8000
- Check browser console for errors

### Audit log not updating
- Confirm Firestore is accessible
- Check internet connection
- Verify Firestore rules allow reads
- Try refreshing page

### Build errors
```bash
npm run build
# If errors occur, clear cache:
rm -rf dist node_modules
npm install
npm run build
```

## Performance Considerations

- **Frontend bundle:** ~611KB (gzipped: 158KB)
- **Model loading:** Instant (structures only, no weights)
- **Prediction latency:** ~100-200ms (local processing)
- **Firestore sync:** Real-time (<100ms typical)
- **Image upload:** Limited by network and image size

## Future Enhancements

1. **Real ML Models** - Replace simulated predictions with actual trained models
2. **Database Upgrade** - Move to Supabase for additional features
3. **User Authentication** - Email/password login instead of anonymous
4. **Advanced Analytics** - Track diagnosis patterns, accuracy rates
5. **Model Versioning** - A/B test different model versions
6. **Image Processing** - Pre-processing and normalization
7. **Batch Predictions** - Process multiple images at once
8. **Export Reports** - Generate PDF diagnosis reports

## Security Notes

### Current Implementation
- Anonymous auth suitable for demonstration
- Firestore rules allow public write (demo purposes)

### Production Recommendations
- Implement proper user authentication
- Restrict Firestore writes to authenticated users
- Add API rate limiting
- Implement request signing/verification
- Use HTTPS only
- Add CORS restrictions
- Log all API requests
- Implement audit trail for data access

## License

This project is provided as-is for educational and demonstration purposes.

## Support

For issues or questions:
1. Check the Troubleshooting section above
2. Review Firebase documentation
3. Check backend logs for server errors
4. Check browser console for client errors

---

**Last Updated:** January 2025
**Version:** 1.0.0
"# Multi_disease_Diag_ML" 
