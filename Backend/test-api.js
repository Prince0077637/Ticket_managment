const http = require("http");

const BASE_URL = "http://localhost:3000";
let authToken = null;
let testUserId = null;
let testTicketId = null;
let testCommentId = null;

// Helper function to make HTTP requests
function makeRequest(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(BASE_URL + path);
    const options = {
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      method: method,
      headers: {
        "Content-Type": "application/json",
        ...headers,
      },
    };

    if (authToken && !headers["Authorization"]) {
      options.headers["Authorization"] = `Bearer ${authToken}`;
    }

    const req = http.request(options, (res) => {
      let data = "";
      res.on("data", (chunk) => {
        data += chunk;
      });
      res.on("end", () => {
        try {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: data ? JSON.parse(data) : null,
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            headers: res.headers,
            body: data,
          });
        }
      });
    });

    req.on("error", reject);

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function test() {
  console.log("🚀 Starting API Tests...\n");
  console.log("=".repeat(60));

  try {
    // Test 1: Health Check
    console.log("\n✓ TEST 1: Health Check (GET /)");
    let res = await makeRequest("GET", "/");
    console.log(`  Status: ${res.status}`);
    console.log(`  Response:`, res.body);

    // Test 2: Login
    console.log("\n✓ TEST 2: Login (POST /auth/login)");
    res = await makeRequest("POST", "/auth/login", {
      email: "manager@example.com",
      password: "password123",
    });
    console.log(`  Status: ${res.status}`);
    if (res.status === 200) {
      authToken = res.body.token;
      console.log(`  ✓ Token received:`, authToken.substring(0, 20) + "...");
    } else {
      console.log(`  ✗ Error:`, res.body);
    }

    // Test 3: List Users
    console.log("\n✓ TEST 3: List Users (GET /users)");
    res = await makeRequest("GET", "/users");
    console.log(`  Status: ${res.status}`);
    if (res.status === 200) {
      console.log(
        `  ✓ Users found:`,
        res.body.length || res.body.users?.length || 0,
      );
    } else {
      console.log(`  ✗ Error:`, res.body);
    }

    // Test 4: Create User (MANAGER only)
    console.log("\n✓ TEST 4: Create User (POST /users)");
    res = await makeRequest("POST", "/users", {
      name: "Test User",
      email: `test-${Date.now()}@example.com`,
      password: "password123",
      role: "USER",
    });
    console.log(`  Status: ${res.status}`);
    if (res.status === 201) {
      testUserId = res.body.id; // Changed from _id to id
      console.log(`  ✓ User created:`, testUserId);
    } else {
      console.log(`  ✗ Error:`, res.body);
    }

    // Test 5: Create Ticket
    console.log("\n✓ TEST 5: Create Ticket (POST /tickets)");
    res = await makeRequest("POST", "/tickets", {
      title: "Test Ticket Issue",
      description: "This is a test ticket with detailed description",
      priority: "HIGH",
    });
    console.log(`  Status: ${res.status}`);
    if (res.status === 201) {
      testTicketId = res.body._id;
      console.log(`  ✓ Ticket created:`, testTicketId);
    } else {
      console.log(`  ✗ Error:`, res.body);
    }

    // Test 6: List Tickets
    console.log("\n✓ TEST 6: List Tickets (GET /tickets)");
    res = await makeRequest("GET", "/tickets");
    console.log(`  Status: ${res.status}`);
    if (res.status === 200) {
      console.log(
        `  ✓ Tickets found:`,
        res.body.length || res.body.tickets?.length || 0,
      );
    } else {
      console.log(`  ✗ Error:`, res.body);
    }

    // Test 7: Add Comment to Ticket
    if (testTicketId) {
      console.log("\n✓ TEST 7: Add Comment (POST /tickets/:id/comments)");
      res = await makeRequest("POST", `/tickets/${testTicketId}/comments`, {
        comment: "This is a test comment",
      });
      console.log(`  Status: ${res.status}`);
      if (res.status === 201) {
        testCommentId = res.body._id;
        console.log(`  ✓ Comment created:`, testCommentId);
      } else {
        console.log(`  ✗ Error:`, res.body);
      }
    }

    // Test 8: Get Ticket Comments
    if (testTicketId) {
      console.log(
        "\n✓ TEST 8: Get Ticket Comments (GET /tickets/:id/comments)",
      );
      res = await makeRequest("GET", `/tickets/${testTicketId}/comments`);
      console.log(`  Status: ${res.status}`);
      if (res.status === 200) {
        console.log(
          `  ✓ Comments found:`,
          res.body.length || res.body.comments?.length || 0,
        );
      } else {
        console.log(`  ✗ Error:`, res.body);
      }
    }

    // Test 9: Assign Ticket
    if (testTicketId) {
      console.log("\n✓ TEST 9: Assign Ticket (PATCH /tickets/:id/assign)");
      // First, get a user ID to assign to
      res = await makeRequest("GET", "/users");
      let assignToUserId = res.body[0]?.id || "defaultUserId";

      res = await makeRequest("PATCH", `/tickets/${testTicketId}/assign`, {
        userId: assignToUserId, // Changed from assignedTo to userId
      });
      console.log(`  Status: ${res.status}`);
      if (res.status === 200) {
        console.log(`  ✓ Ticket assigned successfully`);
      } else {
        console.log(`  ✗ Error:`, res.body);
      }
    }

    // Test 10: Update Ticket Status
    if (testTicketId) {
      console.log(
        "\n✓ TEST 10: Update Ticket Status (PATCH /tickets/:id/status)",
      );
      res = await makeRequest("PATCH", `/tickets/${testTicketId}/status`, {
        status: "IN_PROGRESS",
      });
      console.log(`  Status: ${res.status}`);
      if (res.status === 200) {
        console.log(`  ✓ Ticket status updated`);
      } else {
        console.log(`  ✗ Error:`, res.body);
      }
    }

    // Test 11: Update Comment
    if (testCommentId) {
      console.log("\n✓ TEST 11: Update Comment (PATCH /comments/:id)");
      res = await makeRequest("PATCH", `/comments/${testCommentId}`, {
        comment: "Updated test comment",
      });
      console.log(`  Status: ${res.status}`);
      if (res.status === 200) {
        console.log(`  ✓ Comment updated`);
      } else {
        console.log(`  ✗ Error:`, res.body);
      }
    }

    // Test 12: Delete Ticket (MANAGER only)
    if (testTicketId) {
      console.log("\n✓ TEST 12: Delete Ticket (DELETE /tickets/:id)");
      res = await makeRequest("DELETE", `/tickets/${testTicketId}`);
      console.log(`  Status: ${res.status}`);
      if (res.status === 204) {
        console.log(`  ✓ Ticket deleted`);
      } else {
        console.log(`  ✗ Error:`, res.body);
      }
    }

    console.log("\n" + "=".repeat(60));
    console.log("\n✅ API Tests Completed!\n");
  } catch (error) {
    console.error("❌ Test Error:", error.message);
  }

  process.exit(0);
}

// Wait a moment for the server to be ready, then start tests
setTimeout(test, 1000);
