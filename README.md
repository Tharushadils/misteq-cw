<div align="center">
  <img src="screenshots/logo.jpeg" alt="MisteQ App Icon" width="120" />
  <h1>MisteQ — MCQ Mistake Bank & Revision App</h1>
  <p><strong>Learn from every mistake.</strong></p>
  <p>
    A cross-platform mobile application built with <strong>React Native (Expo)</strong>, <strong>Firebase</strong>, and <strong>OCR.space</strong> to help students capture, organize, and master missed Multiple-Choice Questions (MCQs).
  </p>
</div>

---

## 📱 Overview

**MisteQ** (by Sofengiee) is a student productivity and exam-revision mobile app designed to turn past MCQ mistakes into active study material. Instead of letting wrong answers get lost in notebooks, students can scan or enter missed questions, preserve accompanying diagrams, record voice-note explanations, organize everything by subject and module, and run randomized 10-question daily practice workouts.

---

## ✨ Key Features

- **🔐 Authentication & Account Security**
  - Email/password registration and login powered by **Firebase Authentication**.
  - Built-in **Forgot Password** flow with branded password-reset emails.
  - Persistent user sessions and profile management (display name editing, study progress stats, and logout confirmation).
- **📸 Smart MCQ Capture (OCR.space + Manual Entry)**
  - **Camera Scan & Gallery Scan** powered by the **OCR.space API** with built-in blur checking.
  - **Optional Diagram Preservation** with *Snap & Crop* or *Pick & Crop* support.
  - Dynamic MCQ options with tap-to-select correct answer and optional audio/voice explanations (`expo-audio`).
- **🗂️ Subject & Module Organization**
  - Create, color-code, edit, and delete **Subjects** and nested **Modules**.
  - Case-insensitive duplicate prevention for subjects and modules.
  - Referential integrity checks that prevent deleting subjects or modules linked to existing saved questions.
- **⚡ Daily Practice Workout**
  - Randomized practice sessions of **up to 10 mistakes** per workout.
  - Filter workouts by specific subjects or practice across all mistakes.
  - Track mastery status (*Needs Review* vs. *Mastered*) to monitor progress over time.
- **🎨 Polished UI/UX**
  - Cohesive bright orange (`#FF7417`) and warm cream (`#F3E8E2`) visual theme.
  - Custom app-wide themed alert modal (`AlertContext`) replacing native system alerts.
  - Animated startup intro screen powered by `expo-image`.

---

## 🔍 OCR Scanner Workflow

1. **Capture or Pick:** Scan a printed MCQ directly using the camera or select an image from the gallery.
2. **Blur Check:** Automatically checks image clarity before sending it to the OCR engine to minimize extraction errors.
3. **OCR.space Text Extraction:** Sends the image to the **OCR.space API** to extract the question text and populate the MCQ form for quick review and editing.
4. **Diagram Detection & Cropping:** Detects diagrams inside the question and prompts to attach/crop them separately so visual context is preserved alongside the text.

---

## 🖼️ Screenshots

### Authentication
| Login | Sign Up |
| :---: | :---: |
| <img src="screenshots/loginm.jpeg" alt="Login Screen" width="240" /> | <img src="screenshots/join.jpeg" alt="Sign Up Screen" width="240" /> |

### Core Experience
| Home (Mistake Bank) | Add MCQ (OCR & Manual) | Daily Practice Workout |
| :---: | :---: | :---: |
| <img src="screenshots/home.jpeg" alt="Home Screen" width="220" /> | <img src="screenshots/add.jpeg" alt="Add Mistake Screen" width="220" /> | <img src="screenshots/practice.jpeg" alt="Practice Screen" width="220" /> |

### Organization & Profile
| Subjects & Modules | User Profile & Mastery Stats |
| :---: | :---: |
| <img src="screenshots/sub.jpeg" alt="Subjects Screen" width="240" /> | <img src="screenshots/user.jpeg" alt="Profile Screen" width="240" /> |

---

## 🛠️ Tech Stack

| Category | Technology |
| :--- | :--- |
| **Framework** | React Native, Expo (Expo Router) |
| **Language** | TypeScript |
| **Backend & Database** | Firebase Authentication, Cloud Firestore |
| **OCR & Image Processing** | **OCR.space API** (Text Extraction), Blur Detection, Diagram Cropping (`expo-image-picker`, `expo-image-manipulator`) |
| **State Management** | React Context API (`AuthContext`, `MistakeContext`, `AlertContext`) |
| **Media & Audio** | `expo-image`, `expo-audio` |
| **Build & Deployment** | EAS Build (Android APK) |

---

## 📂 Project Structure

```text
misteq/
├── app/
│   ├── (auth)/
│   │   ├── _layout.tsx        # Auth stack navigation
│   │   ├── login.tsx          # Login & Forgot Password modal
│   │   └── register.tsx       # Account registration
│   ├── (tabs)/
│   │   ├── _layout.tsx        # Bottom tab navigation & intro animation
│   │   ├── index.tsx          # Home (Mistake Bank & filters)
│   │   ├── add.tsx            # Add MCQ (OCR.space, diagram crop, voice note)
│   │   ├── practice.tsx       # 10-question daily practice workout
│   │   ├── subjects.tsx       # Subject & module CRUD management
│   │   └── profile.tsx        # Study progress, library stats & account
│   └── _layout.tsx            # Root providers & auth routing
├── src/
│   ├── components/            # Reusable UI components (e.g., QuestionCard)
│   ├── context/               # AuthContext, MistakeContext, AlertContext
│   ├── services/              # Firebase config, authService, storageService, OCR service
│   └── types/                 # TypeScript interfaces
├── assets/                    # App icons, splash screen, illustrations
├── screenshots/               # App screenshots for documentation
├── app.json                   # Expo & Android build configuration
└── eas.json                   # EAS Build profiles
```

---

## 🚀 Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v18+ recommended)
- [Expo CLI](https://docs.expo.dev/) & Expo Go app (for development testing)
- A configured [Firebase](https://console.firebase.google.com/) project with **Authentication (Email/Password)** and **Cloud Firestore** enabled
- A free API key from [OCR.space](https://ocr.space/ocrapi)

### Installation

1. **Clone the repository**
   ```bash
   git clone [https://github.com/](https://github.com/)<your-username>/misteq.git
   cd misteq
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure Firebase & OCR.space API**
   - Add your Firebase credentials in `src/services/firebaseConfig.ts`.
   - Add your OCR.space API key in your `.env` file (e.g., `EXPO_PUBLIC_OCR_SPACE_API_KEY=your_api_key`) or your OCR service configuration to enable Camera/Gallery scanning.

4. **Run the development server**
   ```bash
   npx expo start
   ```
   Scan the QR code with **Expo Go** (Android/iOS) or press `a` to launch on an Android emulator.

---

## 📦 Building the Android APK

This project is configured with **EAS Build** to generate a standalone installable `.apk` file:

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

---

## 📄 License

Developed as a Mobile Application Development coursework project — **MisteQ by Sofengiee**.