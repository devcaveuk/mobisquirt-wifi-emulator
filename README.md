# Megasquirt WiFi Emulator Server

TCP/IP server that emulates a Megasquirt ECU for testing mobile app communication over WiFi. This emulator responds with the same data as the `DemoCommunicationAdapter`, allowing you to test TCP communication on a real device without needing actual ECU hardware.

## Features

- ✅ Emulates Megasquirt ECU communication protocol
- ✅ Listens on TCP port 9001 (configurable)
- ✅ Returns realistic runtime data samples
- ✅ Supports signature queries and page data requests
- ✅ Cycles through 8 different engine operating conditions
- ✅ Supports multiple simultaneous connections
- ✅ Detailed logging of all commands and responses

## Prerequisites

- Node.js (v14 or higher)
- Network connectivity between your development machine and mobile device

## Quick Start

### 1. Start the Server

From the WiFiEmulator directory:

```bash
node server.js
```

Or from the project root:

```bash
npm run emulator
```

The server will start on port 9001 by default.

### 2. Find Your Machine's IP Address

**macOS:**

```bash
ifconfig | grep "inet " | grep -v 127.0.0.1
```

**Windows:**

```bash
ipconfig
```

**Linux:**

```bash
ip addr show | grep "inet "
```

Example: `192.168.1.100`

### 3. Connect Your App

In your mobile app:

1. Go to Connection Settings
2. Select "WiFi" connection type
3. Enter:
   - Host: Your machine's IP address (e.g., `192.168.1.100`)
   - Port: `9001`
4. Connect

## Usage

### Starting the Server

**Default port (9001):**

```bash
node server.js
```

**Custom port:**

```bash
node server.js 8888
```

### Server Output

When running, you'll see:

```
╔═══════════════════════════════════════════════════════════╗
║   Mobisquirt WiFi Emulator Server                        ║
╚═══════════════════════════════════════════════════════════╝

✓ Server listening on port 9001

  Connect your app to:
    Host: localhost (or your machine's IP)
    Port: 9001
```

When a client connects:

```
✓ New connection from 192.168.1.50:54321

[192.168.1.50:54321] Received command: "S"
[192.168.1.50:54321] → Signature (32 bytes)

[192.168.1.50:54321] Received command: "R"
[192.168.1.50:54321] → Runtime data sample 0 (39 bytes)
```

### Stopping the Server

Press `Ctrl+C` to gracefully shut down the server.

## Supported Commands

The emulator supports the same commands as a real Megasquirt ECU:

| Command           | Description        | Response                               |
| ----------------- | ------------------ | -------------------------------------- |
| `S` or `Q`        | Query signature    | Returns signature string (32 bytes)    |
| `R` or `A`        | Query runtime data | Returns current sample data (39 bytes) |
| `P\001` - `P\010` | Select page        | Acknowledges page selection            |
| `V`               | Get page data      | Returns selected page data             |

## Demo Data

The emulator cycles through the data och blocks in order, all clients receive the same data by using a shared index between each connection

## Network Configuration

### Firewall Settings

Make sure your firewall allows incoming connections on port 9001:

**macOS:**
System Preferences → Security & Privacy → Firewall → Firewall Options → Allow incoming connections for Node.js

**Windows:**
Windows Defender Firewall → Advanced Settings → Inbound Rules → New Rule → Port → TCP → 9001

**Linux:**

```bash
sudo ufw allow 9001/tcp
```

### Same Network Requirement

Both your development machine (running the emulator) and your mobile device must be on the same network (WiFi or LAN).

## Testing

### Test with netcat (nc)

You can test the emulator without the mobile app:

```bash
# Connect to the emulator
nc localhost 9001

# Send commands (type and press Enter):
S     # Get signature
R     # Get runtime data
R     # Get next runtime sample
```

### Test with curl (TCP mode)

```bash
echo "S" | nc localhost 9001 | hexdump -C
```

## Troubleshooting

### "Port already in use" Error

Another process is using port 9001. Either:

- Stop the other process
- Use a different port: `node server.js 9002`

### Mobile App Can't Connect

1. **Check firewall**: Ensure port 9001 is allowed
2. **Check network**: Ensure devices are on the same network
3. **Verify IP**: Use `ping` to verify connectivity
4. **Check port**: Ensure you're using the correct port number

### No Data Received

Check the server console for error messages. The server logs all incoming commands and outgoing responses.

## Development

### Project Structure

```
WiFiEmulator/
├── server.js           # Main TCP server
├── package.json        # Node.js package configuration
├── demoData/           # Sample data files
│   ├── rawdata.json    # Runtime data samples
│   └── pagesdata.json  # Page configuration data
└── README.md           # This file
```

### Modifying Demo Data

Edit `demoData/rawdata.json` to customize the runtime data samples or add new operating conditions.

### Adding New Commands

Edit `server.js` and add new cases to the `handleCommand()` method in the `ClientConnection` class.

## License

MIT
