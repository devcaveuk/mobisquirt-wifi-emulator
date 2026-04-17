#!/usr/bin/env node

/**
 * Mobisquirt WiFi Emulator Server - MS1-Extra Demo Data
 *
 * TCP server that emulates a Megasquirt ECU for testing TCP communication
 * in the mobile app. Responds with the same data as DemoCommunicationAdapter.
 *
 * Usage:
 *   node server.js [port]
 *
 * Default port: 9001
 */

const net = require("net");
const fs = require("fs");
const path = require("path");

const PORT = process.argv[2] || 9001;

// Load demo data
const rawdataPath = path.join(__dirname, "demoData", "rawdata.json");
const pagesdataPath = path.join(__dirname, "demoData", "pagesdata.json");

let rawdata, pagesdata;

try {
  rawdata = JSON.parse(fs.readFileSync(rawdataPath, "utf8"));
  pagesdata = JSON.parse(fs.readFileSync(pagesdataPath, "utf8"));
  console.log(
    `✓ Loaded demo data: ${rawdata.chunkCount} runtime samples, ${pagesdata.pagecount} pages`,
  );
} catch (error) {
  console.error("✗ Failed to load demo data:", error.message);
  process.exit(1);
}

/**
 * Client connection state
 */
class ClientConnection {
  constructor(socket) {
    this.socket = socket;
    this.selectedPage = 0;
    this.clientId = `${socket.remoteAddress}:${socket.remotePort}`;
  }

  /**
   * Handle incoming command from client
   */
  handleCommand(command, dataIndex = -1) {
    let cmd = command.toString("utf8").trim();
    console.log(`[${this.clientId}] Received command: "${cmd}"`);

    let response = null;

    if (cmd.length === 3) {
      // Handle 3-character commands (e.g., "P\x01")
      if (cmd[0] === "P" && cmd[2] == "V") {
        console.log("Page data request after page select", cmd.charCodeAt(1));
        switch (cmd[1]) {
          case "\u0001":
            this.selectedPage = 1;
            break;
          case "\u0002":
            this.selectedPage = 2;
            break;
          case "\u0003":
            this.selectedPage = 3;
            break;
          case "\u0000":
            this.selectedPage = 4;
            break;
          case "\u0004":
            this.selectedPage = 5;
            break;
          case "\u0005":
            this.selectedPage = 6;
            break;
          case "\u0006":
            this.selectedPage = 7;
            break;
          case "\u0007":
            this.selectedPage = 8;
            break;
          case "\u0008":
            this.selectedPage = 9;
            break;
          default:
            this.selectedPage = 0;
            break;
        }
        console.log("selected page ?", this.selectedPage);
        cmd = "V";
      }
    }

    switch (cmd) {
      case "c": // Signature request - used for most other ms ini files
      case "C": // Signature request
        // Return signature string
        response = Buffer.from("01");
        console.log(
          `[${this.clientId}] → Serial check (${response.length} bytes)`,
        );
        break;

      case "Q": // Signature request - used for most other ms ini files
      case "S": // Signature request
      case "T":
        // Return signature string
        response = Buffer.from("MS1/Extra format 029y3 *********", "ascii");
        console.log(
          `[${this.clientId}] → Signature (${response.length} bytes)`,
        );
        break;

      case "R": // Runtime data request (msns-extra.ini uses 'R')
      case "A": // Alternative runtime data command
        // Get current sample and prepare it for transmission
        const sample = rawdata.data[dataIndex >= 0 ? dataIndex : 0];
        response = Buffer.from(sample);
        console.log(
          `[${this.clientId}] → Runtime data sample ${dataIndex >= 0 ? dataIndex : 0} (${response.length} bytes)`,
        );
        break;

      case "P\u0001": // Select page 1
        this.selectedPage = 1;
        response = Buffer.alloc(0);
        console.log(`[${this.clientId}] → Selected page 1`);
        break;

      case "P\u0002":
        this.selectedPage = 2;
        response = Buffer.alloc(0);
        console.log(`[${this.clientId}] → Selected page 2`);
        break;

      case "P\u0003":
        this.selectedPage = 3;
        response = Buffer.alloc(0);
        console.log(`[${this.clientId}] → Selected page 3`);
        break;

      case "P\u0004":
        this.selectedPage = 4;
        response = Buffer.alloc(0);
        console.log(`[${this.clientId}] → Selected page 4`);
        break;

      case "P\u0005":
        this.selectedPage = 5;
        response = Buffer.alloc(0);
        console.log(`[${this.clientId}] → Selected page 5`);
        break;

      case "P\u0006":
        this.selectedPage = 6;
        response = Buffer.alloc(0);
        console.log(`[${this.clientId}] → Selected page 6`);
        break;

      case "P\u0007":
        this.selectedPage = 7;
        response = Buffer.alloc(0);
        console.log(`[${this.clientId}] → Selected page 7`);
        break;

      case "P\u0008":
        this.selectedPage = 8;
        response = Buffer.alloc(0);
        console.log(`[${this.clientId}] → Selected page 8`);
        break;

      case "P\u0009":
        this.selectedPage = 9;
        response = Buffer.alloc(0);
        console.log(`[${this.clientId}] → Selected page 9`);
        break;
      case "V": // Page data request
        if (this.selectedPage < 1) {
          console.log("No page selected, defaulting to page 1");
          this.selectedPage = 1;
        }
        if (this.selectedPage < 1 || this.selectedPage > pagesdata.pagecount) {
          response = Buffer.alloc(0);
          console.log(`[${this.clientId}] → Invalid page ${this.selectedPage}`);
        } else {
          console.log(
            `[${this.clientId}] → Preparing data for page ${this.selectedPage}`,
          );
          const pageData = pagesdata.pages[this.selectedPage - 1];
          response = Buffer.from(pageData.data);
          console.log(
            `[${this.clientId}] → Page ${this.selectedPage} data (${response.length} bytes)`,
          );
        }
        break;

      default:
        // Unknown command - return empty data
        response = Buffer.alloc(0);
        console.log(
          `[${this.clientId}] → Unknown command, empty response`,
          cmd,
        );
        break;
    }

    // Send response if available
    if (response) {
      this.socket.write(response);
    }
  }
}

function toHex(str) {
  var result = "";
  for (var i = 0; i < str.length; i++) {
    result += str.charCodeAt(i).toString(16).padStart(2, "0");
  }
  return result;
}

/**
 * Shared data index for all clients
 * This ensures all connected clients receive the same runtime data at any point in time
 */
let dataIndex = 0;

// Update the data index every 100ms
setInterval(() => {
  dataIndex = (dataIndex + 1) % rawdata.chunkCount;
}, 100);

/**
 * Create TCP server
 */
const server = net.createServer((socket) => {
  const client = new ClientConnection(socket);

  console.log(`\n✓ New connection from ${client.clientId}`);
  // Handle incoming data
  socket.on("data", (data) => {
    client.handleCommand(data, dataIndex);
  });

  // Handle connection close
  socket.on("close", (hadError) => {
    console.log(
      `✗ Connection closed: ${client.clientId}${hadError ? " (with error)" : ""}`,
    );
  });

  // Handle errors
  socket.on("error", (error) => {
    console.error(`✗ Socket error for ${client.clientId}:`, error.message);
  });
});

// Handle server errors
server.on("error", (error) => {
  if (error.code === "EADDRINUSE") {
    console.error(`✗ Port ${PORT} is already in use`);
  } else {
    console.error("✗ Server error:", error);
  }
  process.exit(1);
});

// Start listening
server.listen(PORT, () => {
  console.log(
    "\n╔═══════════════════════════════════════════════════════════╗",
  );
  console.log(
    "║   Mobisquirt WiFi Emulator Server - MS1Extra                        ║",
  );
  console.log("╚═══════════════════════════════════════════════════════════╝");
  console.log(`\n✓ Server listening on port ${PORT}`);
  console.log(`\n  Connect your app to:`);
  console.log(`    Host: localhost (or your machine's IP)`);
  console.log(`    Port: ${PORT}`);
  console.log(`\n  To find your machine's IP:`);
  console.log(`    macOS:   ifconfig | grep "inet "`);
  console.log(`    Windows: ipconfig`);
  console.log(`    Linux:   ip addr show`);
  console.log(`\n  Press Ctrl+C to stop the server\n`);
});

// Graceful shutdown
process.on("SIGINT", () => {
  console.log("\n\n✓ Shutting down server...");
  server.close(() => {
    console.log("✓ Server stopped");
    process.exit(0);
  });
});

process.on("SIGTERM", () => {
  console.log("\n\n✓ Shutting down server...");
  server.close(() => {
    console.log("✓ Server stopped");
    process.exit(0);
  });
});
