# WiFi Emulator Quick Start Guide

## Overview

The WiFi Emulator is a TCP server that mimics Megasquirt ECU behavior for testing the mobile app on real devices without needing actual ECU hardware.

## Installation

No installation needed! The emulator uses only Node.js built-in modules.

## Starting the Server

### Option 1: Using npm script (Recommended)

From the project root:

```bash
npm run emulator
```

### Option 2: Direct execution

From the WiFiEmulator directory:

```bash
cd WiFiEmulator
node server.js
```

### Option 3: Custom port

```bash
node server.js 8888
```

## Connecting Your App

1. **Start the emulator** (using any method above)

2. **Find your computer's IP address:**
   - macOS: `ifconfig | grep "inet " | grep -v 127.0.0.1`
   - Windows: `ipconfig`
   - Linux: `ip addr show`

   Example: `192.168.1.100`

3. **In the mobile app:**
   - Go to Connection Settings
   - Select "WiFi" connection type
   - Enter Host: `192.168.1.100` (your computer's IP)
   - Enter Port: `9001`
   - Tap Connect

4. **You should see** in the emulator console:
   ```
   ✓ New connection from 192.168.1.50:54321
   ```

## Testing

Run the included test script:

```bash
cd WiFiEmulator
node test.js
```

Expected output:

```
✓ Connected to emulator
✓ Signature Query (S): Received 32 bytes
✓ Runtime Data (R): Received 39 bytes
✓ Runtime Data (R) - Second Sample: Received 39 bytes

Test Results:
  Passed: 3
  Failed: 0
  Total:  3
```

## Troubleshooting

### "Port already in use"

Another process is using port 9001:

```bash
# Kill existing server
pkill -f "node.*server.js"
# Or use a different port
node server.js 9002
```

### "Connection refused" from app

1. Check firewall settings allow port 9001
2. Ensure devices are on the same WiFi network
3. Verify server is running
4. Test with: `nc localhost 9001` then type `S` and press Enter

### App connects but no data

Check the emulator console for error messages. Each command should log:

```
[192.168.1.50:54321] Received command: "R"
[192.168.1.50:54321] → Runtime data sample 0 (39 bytes)
```

## Demo Data

The emulator cycles through 7560 samples of realistic engine data:

- Idle conditions
- Light/Medium/Heavy cruise
- Various acceleration states
- Wide Open Throttle (WOT)

Each connected client maintains its own position in the cycle.

## Supported Commands

| Command    | Description      | Response Size |
| ---------- | ---------------- | ------------- |
| `S` or `Q` | Get signature    | 32 bytes      |
| `R` or `A` | Get runtime data | 39 bytes      |
| `P\xxx`    | Select page      | 0 bytes       |
| `V`        | Get page data    | Variable      |

## Files

```
WiFiEmulator/
├── server.js           # Main TCP server
├── test.js             # Test script
├── package.json        # Node.js configuration
├── README.md           # Full documentation
├── QUICKSTART.md       # This file
└── demoData/           # Sample data
    ├── rawdata.json    # Runtime samples
    └── pagesdata.json  # Page data
```

## See Also

- [Full README](README.md) - Complete documentation
- [DemoCommunicationAdapter](../src/communication/DEMO_README.md) - In-app demo adapter
- [TcpCommunicationAdapter](../src/communication/TCP_README.md) - TCP client implementation

## Todo

More ECU firmware examples need to be added and it's my intention that each firmware version will run on a different port so all the client has to do is change teh port number to test against a different ECU version.

The MobiSquirt App will have the ability to capture and create the necessary data files for demoData for different firmware versions.
