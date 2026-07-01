# Motion Tracker

A React Native (Expo) app built around the **accelerometer** and **magnetometer**.
It has three tabs: a live motion tracker (steps + shake detection), a compass,
and a step-history log persisted on-device.

## Features
- ✅ Real-time display of raw X/Y/Z accelerometer values and vector magnitude
- ✅ Step counter using a peak-detection algorithm with debounce (avoids double-counting)
- ✅ Shake detector — flags a "shake" gesture when acceleration spikes above a threshold
- ✅ Compass screen using the magnetometer, with a smoothed heading and 16-point cardinal direction
- ✅ Step history persisted with AsyncStorage, viewable as a bar-chart-style list with daily averages
- ✅ Start / Stop controls on both the motion and compass screens
- ✅ Reset button to zero out step and shake counts; Clear History to wipe saved data
- ✅ Graceful handling of unavailable sensors (e.g. running in a simulator without motion support)
- ✅ Bottom tab navigation between Home, Compass, and History
- ✅ Clean, responsive dark-themed UI

## Setup Instructions

### Prerequisites
- Node.js (v18+ recommended)
- npm or yarn
- Expo CLI: `npm install -g expo-cli` (or just use `npx expo`)
- Expo Go app on a physical device (recommended — accelerometer/magnetometer
  data is much more realistic than in a simulator), or an Android/iOS emulator

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/YOUR_USERNAME/your-repo-name.git
   cd your-repo-name
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the app:
   ```bash
   npx expo start
   ```

4. Scan the QR code with the **Expo Go** app on your phone, or press `a` for
   Android emulator / `i` for iOS simulator.

## How to Use

### Home tab
1. Tap **Start Tracking** to begin reading accelerometer data.
2. The card at the top shows live X, Y, Z readings and the combined magnitude.
3. Walk around with the phone in your hand/pocket — the **Steps** counter
   increases each time the app detects a footfall-like motion spike.
4. Give the phone a firm shake — the **Shakes** counter increases and the
   card briefly highlights with "Shake detected!".
5. Tap **Stop Tracking** to pause sensor updates (saves battery).
6. Tap **Reset Counters** to zero out steps and shakes without stopping tracking.
7. Your running step total is auto-saved for the day in the background.

### Compass tab
1. Tap **Start Compass** to begin reading magnetometer data.
2. Hold the phone flat — the dial rotates to keep North fixed, and the
   heading in degrees + cardinal direction (e.g. "NE") is shown below it.

### History tab
- Shows a list of past days with steps recorded, most recent first, plus
  the number of days tracked and your average.
- Automatically refreshes whenever you switch to this tab.
- **Clear History** deletes all saved data (with a confirmation prompt).

## Dependencies
- `react-native`, `expo`
- `expo-sensors` (Accelerometer, Magnetometer)
- `expo-status-bar`
- `@react-navigation/native`, `@react-navigation/bottom-tabs`, `react-native-screens`, `react-native-safe-area-context`
- `@react-native-async-storage/async-storage`

## Project Structure
```
MotionTrackerApp/
├── App.js                     # Bottom tab navigation setup
├── screens/
│   ├── HomeScreen.js          # Sensor subscription, step/shake controls, layout
│   ├── CompassScreen.js       # Magnetometer subscription, heading display
│   └── HistoryScreen.js       # Reads persisted step history, renders list
├── components/
│   ├── SensorReadout.js       # Live X/Y/Z + magnitude display
│   ├── StepCounter.js         # Step count display
│   ├── ShakeAlert.js          # Shake count + flash indicator
│   ├── CompassDial.js         # Rotating compass dial UI
│   └── HistoryRow.js          # Single day's step count + bar chart row
├── utils/
│   ├── motionUtils.js         # StepDetector & ShakeDetector algorithms (pure logic)
│   ├── compassUtils.js        # Heading calculation, smoothing, direction labels
│   └── stepHistory.js         # AsyncStorage read/write for daily step counts
├── package.json
├── app.json
└── README.md
```

## Known Issues
- Step detection uses a simple magnitude-threshold algorithm rather than a
  full gait-recognition model, so counts are approximate and work best when
  the phone is held steady in hand while walking.
- Compass accuracy depends on the device's magnetometer calibration and
  nearby magnetic interference (metal desks, speakers, etc.).
- Accelerometer/magnetometer are not available on all emulators — test on a
  physical device with Expo Go for the most accurate results.

## Future Improvements
- Add a line chart visualizing acceleration or step trends over time.
- Support gyroscope data for a combined "motion score."
- Add haptic feedback on shake detection and step milestones.
- Weekly/monthly history aggregation and goal-setting.

## Author
Dontrez Henley

## Changelog
- v1.0 — Initial release with accelerometer tracking, compass, and step history.
