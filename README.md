# MisteQ — MCQ Mistake Bank & Revision App

<div align="center">
  <img src="screenshots/logo.jpeg" alt="MisteQ App Icon" width="120" />

  <h1>MisteQ</h1>
  <h3>MCQ Mistake Bank & Revision App</h3>

  <p><strong>Learn from every mistake.</strong></p>

  <p>
    A cross-platform mobile application built with
    <strong>React Native (Expo)</strong>, <strong>Firebase</strong>, and
    <strong>OCR.space</strong> to help students capture, organize, review,
    and master missed Multiple-Choice Questions (MCQs).
  </p>

  <p>
    <a href="https://misteq.vercel.app/" target="_blank">
      <img src="https://img.shields.io/badge/Download_APK-FF7417?style=for-the-badge&logo=android&logoColor=white" alt="Download MisteQ APK" />
    </a>
  </p>

  <p>
    <img src="https://img.shields.io/badge/Platform-Android-3DDC84?style=flat-square&logo=android&logoColor=white" alt="Android" />
    <img src="https://img.shields.io/badge/Framework-Expo-000020?style=flat-square&logo=expo&logoColor=white" alt="Expo" />
    <img src="https://img.shields.io/badge/Language-TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/Backend-Firebase-FFCA28?style=flat-square&logo=firebase&logoColor=black" alt="Firebase" />
    <img src="https://img.shields.io/badge/Status-Educational_Preview-FF7417?style=flat-square" alt="Educational Preview" />
  </p>
</div>

---

## 📱 Overview

**MisteQ**, developed by **Sofengiee**, is a student productivity and examination revision application designed to transform past MCQ mistakes into effective learning opportunities.

Students often lose track of incorrectly answered questions, making it difficult to identify weak areas and revise them systematically. MisteQ addresses this problem by providing a centralized digital platform where students can capture, store, organize, and practice their mistakes.

With integrated OCR scanning, diagram preservation, voice-note explanations, subject-based organization, and randomized practice sessions, MisteQ helps students build a personalized mistake bank and improve their understanding through continuous revision.

Whether students prefer scanning printed questions or entering them manually, MisteQ provides a structured and convenient way to learn from every mistake.

---

## 📲 Download the Application

Download the Android APK (Educational Preview) directly through the official MisteQ download portal.

<div align="center">
  <a href="https://misteq.vercel.app/" target="_blank">
    <img src="https://img.shields.io/badge/Download_MisteQ_APK-FF7417?style=for-the-badge&logo=android&logoColor=white" alt="Download MisteQ APK" />
  </a>
  <p><strong>Official Download Portal:</strong> https://misteq.vercel.app/</p>
</div>

> **Note:** The current Android build is released for educational purposes as a preview version. The official Google Play Store release is planned for the future.

---

## ✨ Key Features

### 🔐 Authentication & Account Security

- Secure email and password registration and login using Firebase Authentication.
- Integrated Forgot Password functionality.
- Branded password-reset email experience.
- Persistent authentication sessions.
- User profile management with display name editing.
- Study progress statistics and account logout functionality.
- Confirmation dialogs for important account actions.

### 📸 Smart MCQ Capture & OCR Scanning

- Capture printed MCQs directly using the device camera.
- Select existing images from the device gallery.
- Extract question text using the OCR.space API.
- Built-in image blur checking to help identify unclear captures.
- Automatically populate the MCQ form with extracted text.
- Review and edit OCR-generated content before saving.
- Optional diagram preservation through Snap & Crop and Pick & Crop functionality.
- Dynamic MCQ answer options.
- Select the correct answer directly within the question form.
- Record and attach optional voice-note explanations using `expo-audio`.

### 🗂️ Subject & Module Management

- Create and manage personalized subjects.
- Organize subjects into nested modules.
- Assign custom colors to subjects for easy identification.
- Edit and delete existing subjects and modules.
- Case-insensitive duplicate prevention.
- Referential integrity checks to prevent deleting subjects or modules linked to saved questions.
- Structured organization of mistakes for easier revision.

### ⚡ Daily Practice Workout

- Generate randomized practice sessions containing up to 10 saved mistakes.
- Practice questions from a selected subject.
- Practice across all available subjects.
- Review previously saved mistakes through interactive MCQ sessions.
- Track question mastery status:
  - **Needs Review** – Questions that require further revision.
  - **Mastered** – Questions that the student has successfully mastered.
- Monitor learning progress through repeated practice.

### 🎨 User Interface & Experience

- Consistent bright orange (`#FF7417`) and warm cream (`#F3E8E2`) visual theme.
- Custom application-wide themed alert modal using `AlertContext`.
- Animated startup introduction screen powered by `expo-image`.
- Dedicated screens for authentication, mistake management, practice, subjects, and user profiles.
- Intuitive navigation and reusable interface components.
- Consistent visual styling throughout the application.

---

## 🔍 OCR Scanner Workflow

MisteQ simplifies the process of converting printed MCQs into editable digital questions through an integrated OCR workflow.

**1. Capture or Select an Image**

Students can capture a printed MCQ using the device camera or select an existing image from the gallery.

**2. Image Clarity Verification**

The application performs a built-in blur check to help identify unclear images before submitting them for text extraction.

**3. OCR.space Text Extraction**

The captured image is processed through the OCR.space API. Extracted text is automatically populated into the MCQ form.

**4. Review and Edit Extracted Content**

Students can review the extracted question and answer options, correct recognition errors, and make necessary adjustments before saving.

**5. Diagram Detection and Preservation**

When a question contains a diagram, students can preserve its visual context using the available Snap & Crop or Pick & Crop functionality.

**6. Save to the Mistake Bank**

After completing the question details, students can save the MCQ under the relevant subject and module for future revision.

---

## 🖼️ Application Screenshots

The following screenshots demonstrate the main application interfaces and user experience.

### Authentication

| Login | Sign Up |
|:---:|:---:|
| <img src="screenshots/loginm.jpeg" alt="MisteQ Login Screen" width="240" /> | <img src="screenshots/join.jpeg" alt="MisteQ Registration Screen" width="240" /> |

### Core Experience

| Home – Mistake Bank | Add MCQ – OCR & Manual Entry | Daily Practice Workout |
|:---:|:---:|:---:|
| <img src="screenshots/home.jpeg" alt="MisteQ Home Screen" width="220" /> | <img src="screenshots/add.jpeg" alt="MisteQ Add MCQ Screen" width="220" /> | <img src="screenshots/practice.jpeg" alt="MisteQ Practice Screen" width="220" /> |

### Organization & Profile

| Subjects & Modules | User Profile & Mastery Statistics |
|:---:|:---:|
| <img src="screenshots/sub.jpeg" alt="MisteQ Subjects Screen" width="240" /> | <img src="screenshots/user.jpeg" alt="MisteQ User Profile Screen" width="240" /> |

---

## 🛠️ Technology Stack

MisteQ is developed using a modern mobile application technology stack, combining React Native, Firebase services, and external OCR capabilities.

| Category | Technology |
|:---|:---|
| **Mobile Framework** | React Native, Expo |
| **Navigation** | Expo Router |
| **Programming Language** | TypeScript |
| **Authentication** | Firebase Authentication |
| **Database** | Cloud Firestore |
| **OCR Integration** | OCR.space API |
| **Image Selection** | `expo-image-picker` |
| **Image Processing** | `expo-image-manipulator` |
| **Image Display** | `expo-image` |
| **Audio Recording** | `expo-audio` |
| **State Management** | React Context API |
| **Authentication State** | `AuthContext` |
| **Mistake Management** | `MistakeContext` |
| **Application Alerts** | `AlertContext` |
| **Build & Deployment** | EAS Build |

---

## 📂 Project Structure

The project follows a structured and modular architecture to separate application screens, reusable components, application state, backend services, and type definitions.

```text
misteq/
│
├── app/
│   │
│   ├── (auth)/
│   │   ├── _layout.tsx          # Authentication stack navigation
│   │   ├── login.tsx             # Login & Forgot Password
│   │   └── register.tsx          # User registration
│   │
│   ├── (tabs)/
│   │   ├── _layout.tsx          # Bottom tab navigation & intro animation
│   │   ├── index.tsx             # Home & Mistake Bank
│   │   ├── add.tsx               # Add MCQ, OCR & diagram cropping
│   │   ├── practice.tsx          # Daily practice workout
│   │   ├── subjects.tsx          # Subject & module management
│   │   └── profile.tsx           # User profile & study statistics
│   │
│   └── _layout.tsx              # Root layout & application providers
│
├── src/
│   │
│   ├── components/              # Reusable UI components
│   │
│   ├── context/
│   │   ├── AuthContext           # Authentication state
│   │   ├── MistakeContext        # MCQ and mistake management
│   │   └── AlertContext          # Custom application alerts
│   │
│   ├── services/
│   │   ├── firebaseConfig.ts     # Firebase configuration
│   │   ├── authService.ts        # Authentication services
│   │   ├── storageService.ts     # Data storage services
│   │   └── OCR service           # OCR.space integration
│   │
│   └── types/                   # TypeScript interfaces and types
│
├── assets/                      # App icons, splash screens & illustrations
│
├── screenshots/                 # Application screenshots
│
├── app.json                     # Expo & Android configuration
├── eas.json                     # EAS Build configuration
├── package.json                 # Project dependencies and scripts
└── README.md                    # Project documentation
```

---

## 🚀 Getting Started

Follow the instructions below to set up MisteQ locally for development.

### Prerequisites

Make sure the following tools and services are available before starting:

- **Node.js** (v18 or later recommended) – [Download Node.js](https://nodejs.org/)
- **npm** – Included with Node.js.
- **Expo CLI / Expo tooling** – [Expo Documentation](https://docs.expo.dev/)
- **Expo Go** – For supported development testing on Android/iOS.
- **Firebase Project** – A configured project with Email/Password Authentication and Cloud Firestore enabled.
- **OCR.space API Key** – A free API key for MCQ text extraction.

Useful resources:

- [Expo Documentation](https://docs.expo.dev/)
- [Firebase Console](https://console.firebase.google.com/)
- [OCR.space API Documentation](https://ocr.space/ocrapi)

### 1. Clone the Repository

```bash
git clone https://github.com/<your-username>/misteq.git
cd misteq
```

### 2. Install Dependencies

Install the required project dependencies using npm.

```bash
npm install
```

### 3. Configure Firebase

Create a Firebase project through the [Firebase Console](https://console.firebase.google.com/).

Enable the following Firebase services:

- **Authentication:** Enable Email/Password sign-in.
- **Cloud Firestore:** Create and configure a Firestore database.

Add your Firebase project credentials to:

```text
src/services/firebaseConfig.ts
```

Make sure the Firebase configuration matches your own project settings.

### 4. Configure OCR.space API

Obtain an API key from [OCR.space](https://ocr.space/ocrapi).

Configure the API key in your project's `.env` file:

```env
EXPO_PUBLIC_OCR_SPACE_API_KEY=your_api_key
```

Alternatively, configure it according to the existing OCR service implementation.

> **Security Note:** Expo public environment variables are bundled into the client application and should not be treated as secrets. Avoid placing private credentials in client-side code.

### 5. Start the Development Server

Run the following command:

```bash
npx expo start
```

Once the development server starts:

- Scan the QR code using Expo Go on a supported device.
- Press `a` to launch the Android emulator.
- Use the available Expo development options to test the application.

---

## 📦 Building the Android APK

MisteQ uses **Expo Application Services (EAS Build)** to generate standalone Android application packages.

### 1. Install EAS CLI

```bash
npm install -g eas-cli
```

### 2. Log in to Expo

```bash
eas login
```

### 3. Build the Android APK

The project uses the `preview` build profile configured in `eas.json`.

```bash
eas build -p android --profile preview
```

After the build process is completed, EAS provides a build link where the generated Android APK can be downloaded.

> **Note:** Ensure that the `preview` build profile is configured with an APK-compatible Android build type in `eas.json`.

---

## 🔒 Security & Privacy

MisteQ uses Firebase Authentication to manage user accounts and Cloud Firestore to store application data.

- User authentication is handled through Firebase Authentication.
- Application data is managed through Cloud Firestore.
- OCR processing is performed using the OCR.space API.
- Firebase security rules should be configured to restrict access to authorized user data.
- API credentials should be managed carefully to avoid exposing private secrets.

Users should ensure that their Firebase configuration and Firestore security rules are properly configured before deploying the application for production use.

---

## 🗺️ Future Improvements

The following areas represent potential future development directions for MisteQ:

- Official Google Play Store distribution.
- Enhanced OCR accuracy and text recognition.
- Improved question categorization and revision tools.
- More detailed learning analytics and progress visualization.
- Additional practice and revision modes.
- Further improvements to the user experience and accessibility.

---

## 📄 License & Project Information

**MisteQ** is developed by **Sofengiee** as a Mobile Application Development coursework project.

The application demonstrates the practical implementation of mobile application development concepts, including:

- Cross-platform mobile development.
- Firebase authentication and cloud database integration.
- OCR-based text extraction.
- Image processing and media handling.
- State management using React Context API.
- Interactive MCQ management and revision workflows.
- Android application packaging using EAS Build.

---

<div align="center">
  <h3>MisteQ — Learn from Every Mistake.</h3>
  <p>Built with dedication by <strong>Sofengiee</strong>.</p>
  <a href="https://misteq.vercel.app/">Official Download Portal</a>
</div>
