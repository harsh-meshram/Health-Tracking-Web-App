# 🏥 Health Tracking App

A modern, full-stack web application for tracking personal health metrics including BMI, BMR, and vital signs. Built with vanilla JavaScript and Firebase for data persistence.

![Health Tracking App](https://img.shields.io/badge/Status-Ready-brightgreen)
![License](https://img.shields.io/badge/License-MIT-blue)

## ✨ Features

### 📊 Core Functionality
- **Accurate Health Calculations**: WHO-standard BMI and Mifflin-St Jeor BMR calculations
- **4-Page Progressive Flow**: Intuitive multi-step health assessment
- **Optional Vital Signs Tracking**: Heart rate, blood pressure, blood glucose, oxygen saturation, and body temperature
- **Real-time Firebase Storage**: Secure cloud storage for health records
- **Comprehensive Reports**: Detailed health analysis with categorization

### 🎨 Design Highlights
- **Modern Glassmorphism UI**: Premium aesthetic with backdrop blur effects
- **Vibrant Gradient Backgrounds**: Animated color orbs for visual appeal
- **Smooth Transitions**: 3-second auto-transition between pages
- **Fully Responsive**: Works perfectly on desktop, tablet, and mobile
- **Micro-animations**: Enhanced user experience with hover effects

## 📋 Application Flow

### Page 1: Personal Information
Enter basic details:
- Full Name
- Gender (Male/Female)
- Age
- Weight (kg)
- Height (cm)

### Page 2: Calculation Display
- Displays calculated BMI and BMR
- Auto-transitions to next page after 3 seconds
- Animated loading bar

### Page 3: Optional Health Metrics
Enter vital signs (optional):
- ❤️ Heart Rate (bpm)
- 💓 Blood Pressure (mmHg)
- 🩸 Blood Glucose (mg/dL)
- 🫁 Oxygen Saturation (%)
- 🌡️ Body Temperature (°F)

**Note**: Includes "Skip for Now" button to proceed without entering metrics

### Page 4: Comprehensive Report
View your complete health analysis:
- Personal information summary
- BMI with WHO category (Underweight/Normal/Overweight/Obesity)
- BMR (Basal Metabolic Rate)
- All vital signs (or "-" if skipped)
- Save to Firebase functionality
- Start new assessment option

## 🚀 Getting Started

### Prerequisites
- A modern web browser (Chrome, Firefox, Safari, or Edge)
- A Google account for Firebase
- Internet connection

### Installation

1. **Clone or Download** this repository to your local machine

2. **Set Up Firebase**
   - Follow the detailed instructions in [`FIREBASE_SETUP.md`](FIREBASE_SETUP.md)
   - Create a Firebase project
   - Enable Firestore Database
   - Copy your Firebase configuration

3. **Configure the App**
   - Open `firebase-config.js`
   - Replace the placeholder configuration with your actual Firebase config:
   ```javascript
   const firebaseConfig = {
     apiKey: "YOUR_API_KEY",
     authDomain: "YOUR_AUTH_DOMAIN",
     projectId: "YOUR_PROJECT_ID",
     storageBucket: "YOUR_STORAGE_BUCKET",
     messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
     appId: "YOUR_APP_ID"
   };
   ```

4. **Run the Application**
   - Open `index.html` in your web browser
   - Or use a local server (recommended):
     ```bash
     # Using Python 3
     python -m http.server 8000
     
     # Using Node.js (http-server)
     npx http-server
     ```
   - Navigate to `http://localhost:8000`

## 📁 Project Structure

```
Health Tracking/
├── index.html              # Main HTML file with all 4 pages
├── styles.css              # Modern CSS with glassmorphism
├── app.js                  # Application logic and calculations
├── firebase-config.js      # Firebase configuration
├── FIREBASE_SETUP.md       # Detailed Firebase setup guide
└── README.md               # This file
```

## 🧮 Health Calculations

### BMI (Body Mass Index)
**Formula**: `weight(kg) / (height(m))²`

**WHO Categories**:
- **Underweight**: BMI < 18.5
- **Normal**: BMI 18.5 - 24.9
- **Overweight**: BMI 25 - 29.9
- **Obesity**: BMI ≥ 30

### BMR (Basal Metabolic Rate)
**Formula**: Mifflin-St Jeor Equation

- **Men**: `(10 × weight) + (6.25 × height) - (5 × age) + 5`
- **Women**: `(10 × weight) + (6.25 × height) - (5 × age) - 161`

**Result**: Daily calorie needs at rest (kcal/day)

## 🎨 Design System

### Color Palette
- **Primary**: `hsl(260, 85%, 65%)` - Vibrant purple
- **Secondary**: `hsl(320, 75%, 60%)` - Pink accent
- **Accent**: `hsl(200, 90%, 55%)` - Blue highlight
- **Background**: Dark mode with gradient orbs

### Typography
- **Font**: Inter (Google Fonts)
- **Weights**: 300, 400, 500, 600, 700, 800

### Effects
- Glassmorphism with backdrop blur
- Smooth transitions (0.2s - 0.5s)
- Animated gradient orbs
- Hover micro-interactions

## 🗄️ Firebase Data Structure

Health records are stored in Firestore with the following structure:

```javascript
{
  // User Information
  name: "Harsh",
  gender: "male",
  age: 22,
  weight: 78,
  height: 168,
  
  // Calculated Values
  bmi: 27.6,
  bmr: 1756,
  bmiCategory: "Overweight",
  
  // Optional Health Metrics
  heartRate: "72 bpm",
  bloodPressure: "120/80 mmHg",
  bloodGlucose: "90 mg/dL",
  oxygenSaturation: "98%",
  bodyTemperature: "98.6°F",
  
  // Metadata
  timestamp: ServerTimestamp,
  createdAt: ISO8601String
}
```

## 🔒 Security Notes

> [!WARNING]
> The default Firebase configuration uses **test mode** which allows unrestricted read/write access for 30 days. Before deploying to production:
> 1. Implement Firebase Authentication
> 2. Update Firestore security rules
> 3. Restrict access based on user authentication

## 🌐 Browser Compatibility

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+

## 📱 Responsive Breakpoints

- **Desktop**: > 768px
- **Tablet**: 481px - 768px
- **Mobile**: ≤ 480px

## 🛠️ Technologies Used

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Firebase (Firestore)
- **Fonts**: Google Fonts (Inter)
- **Design**: Glassmorphism, CSS Animations

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest new features
- Submit pull requests

## 📄 License

This project is licensed under the MIT License.

## 📧 Support

For issues or questions:
1. Check `FIREBASE_SETUP.md` for Firebase-related issues
2. Open browser console (F12) to check for errors
3. Verify Firebase configuration is correct

## 🎯 Future Enhancements

- [ ] User authentication system
- [ ] Historical data tracking and charts
- [ ] PDF report export
- [ ] Multiple unit systems (Imperial/Metric)
- [ ] Health goal setting and tracking
- [ ] Mobile app (React Native)

---

**Made with ❤️ for better health tracking**
