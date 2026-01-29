const form = document.getElementById("mediaPlanForm");
const loader = document.getElementById("loader");
const resultsCard = document.getElementById("resultsCard");
const submitBtn = document.getElementById("submitBtn");
const errorMessage = document.getElementById("errorMessage");

const API_URL = "https://n8n-b41v.onrender.com/webhook-test/dad3f243-7d7b-468c-9cca-49f02ba7cce1";
// const API_URL = "https://n8n-b41v.onrender.com/webhook-test/9de574d8-1541-4676-b3e4-2d5d0eceebda";

// Session ID counter - starts at 0 and increments with each submission
let sessionId = 0;

// Platform badge colors
function getPlatformBadge(platform) {
  const badges = {
    Instagram: "badge-instagram",
    YouTube: "badge-youtube",
    TikTok: "badge-tiktok",
    Twitter: "badge-twitter",
  };
  const badgeClass = badges[platform] || "badge-instagram";
  return `<span class="badge ${badgeClass}">${platform}</span>`;
}

// Show error message
function showError(message) {
  errorMessage.textContent = message;
  errorMessage.classList.add("active");
  setTimeout(() => {
    errorMessage.classList.remove("active");
  }, 30000);
}

// Hide error message
function hideError() {
  errorMessage.classList.remove("active");
}

// Populate influencers table
function populateInfluencers(influencers) {
  console.log(influencers);
  const tbody = document.getElementById("influencersBody");
  tbody.innerHTML = "";

  if (!influencers || influencers.length === 0) {
    document.getElementById("influencersSection").style.display = "none";
    return;
  }

  document.getElementById("influencersSection").style.display = "block";

  influencers.forEach((influencer) => {
    const row = document.createElement("tr");

    const strengthsList =
      influencer.strengths && influencer.strengths.length > 0
        ? `<ul class="strengths-list">${influencer.strengths.map((s) => `<li>${s}</li>`).join("")}</ul>`
        : "N/A";

    row.innerHTML = `
                    <td><strong>${influencer.id || "N/A"}</strong></td>
                    <td>${getPlatformBadge(influencer.platform || "N/A")}</td>
                    <td>${influencer.niche || "N/A"}</td>
                    <td>${strengthsList}</td>
                `;
    tbody.appendChild(row);
  });
}

// Populate theaters table
function populateTheaters(theaters) {
  console.log(theaters);
  const tbody = document.getElementById("theatersBody");
  tbody.innerHTML = "";

  if (!theaters || theaters.length === 0) {
    document.getElementById("theatersSection").style.display = "none";
    return;
  }

  document.getElementById("theatersSection").style.display = "block";

  theaters.forEach((theater) => {
    const row = document.createElement("tr");

    const advantagesList =
      theater.advantages && theater.advantages.length > 0
        ? `<ul class="advantages-list">${theater.advantages.map((a) => `<li>${a}</li>`).join("")}</ul>`
        : "N/A";

    row.innerHTML = `
                    <td><strong>${theater.name || "N/A"}</strong></td>
                    <td>${advantagesList}</td>
                `;
    tbody.appendChild(row);
  });
}

// Populate LED boards table
function populateLEDBoards(ledBoards) {
  console.log(ledBoards);
  const tbody = document.getElementById("ledBoardsBody");
  tbody.innerHTML = "";

  if (!ledBoards || ledBoards.length === 0) {
    document.getElementById("ledBoardsSection").style.display = "none";
    return;
  }

  document.getElementById("ledBoardsSection").style.display = "block";

  ledBoards.forEach((board) => {
    const row = document.createElement("tr");

    const advantagesList =
      board.advantages && board.advantages.length > 0
        ? `<ul class="advantages-list">${board.advantages.map((a) => `<li>${a}</li>`).join("")}</ul>`
        : "N/A";

    row.innerHTML = `
                    <td><strong>${board.location || "N/A"}</strong></td>
                    <td>${board.boardId || "N/A"}</td>
                    <td>${advantagesList}</td>
                `;
    tbody.appendChild(row);
  });
}

// Parse text response and convert to structured data
function parseTextResponse(text) {
  const result = {
    influencers: [],
    theaters: [],
    ledStreetBoards: []
  };

  // Split by double newlines or section headers
  const sections = text.split(/\n\n+/);
  
  let currentSection = null;
  
  sections.forEach(section => {
    const trimmedSection = section.trim();
    
    if (trimmedSection.toLowerCase().includes('influencer')) {
      currentSection = 'influencers';
    } else if (trimmedSection.toLowerCase().includes('theater')) {
      currentSection = 'theaters';
    } else if (trimmedSection.toLowerCase().includes('led') || trimmedSection.toLowerCase().includes('board')) {
      currentSection = 'ledStreetBoards';
    } else if (currentSection && trimmedSection.length > 0) {
      // Parse the content based on current section
      const lines = trimmedSection.split('\n');
      
      lines.forEach(line => {
        const trimmedLine = line.trim();
        if (!trimmedLine || trimmedLine.toLowerCase().includes('influencer') || 
            trimmedLine.toLowerCase().includes('theater') || 
            trimmedLine.toLowerCase().includes('led street board')) {
          return;
        }
        
        if (currentSection === 'influencers') {
          // Parse: INF-BLR-009 (Instagram) – Description
          const match = trimmedLine.match(/^([A-Z\-0-9]+)\s*\(([^)]+)\)\s*[–-]\s*(.+)$/);
          if (match) {
            result.influencers.push({
              id: match[1],
              platform: match[2],
              niche: 'Fashion', // Can be extracted if available
              strengths: [match[3]]
            });
          }
        } else if (currentSection === 'theaters') {
          // Parse: INOX Bellandur – Description
          const match = trimmedLine.match(/^([^–-]+)\s*[–-]\s*(.+)$/);
          if (match) {
            result.theaters.push({
              name: match[1].trim(),
              advantages: [match[2].trim()]
            });
          }
        } else if (currentSection === 'ledStreetBoards') {
          // Parse: Whitefield – Description
          const match = trimmedLine.match(/^([^–-]+)\s*[–-]\s*(.+)$/);
          if (match) {
            result.ledStreetBoards.push({
              location: match[1].trim(),
              boardId: 'LED-' + match[1].trim().toUpperCase().replace(/\s+/g, '-'),
              advantages: [match[2].trim()]
            });
          }
        }
      });
    }
  });
  
  return result;
}

// Handle form submission
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideError();

  // Get form values
  const description = document.getElementById("description").value.trim();
  const budget = document.getElementById("budget").value.trim();
  const productCategory = document
    .getElementById("productCategory")
    .value.trim();
  const city = document.getElementById("city").value.trim();
  const pincode = document.getElementById("pincode").value.trim();

  // Validate inputs
  if (!description || !budget || !productCategory || !city || !pincode) {
    showError("Please fill in all required fields.");
    return;
  }

  // Validate pincode format
  if (!/^[0-9]{6}$/.test(pincode)) {
    showError("Please enter a valid 6-digit pincode.");
    return;
  }

  // Show loader
  loader.classList.add("active");
  submitBtn.disabled = true;
  resultsCard.classList.remove("active");

  try {
    // Prepare request body
    const requestBody = {
      description: description,
      budget: parseFloat(budget),
      productCategory: productCategory,
      pincode: pincode,
      city: city,
      sessionId: sessionId,
    };

    // Increment session ID for next submission
    sessionId++;

    // Make API call
    const response = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    console.log(response);

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`HTTP error! status: ${response.status} - ${errorText}`);
    }

    // Get response text first to inspect it
    const responseText = await response.text();
    console.log('Raw response:', responseText);
    
    // Try to parse as JSON
    let data;
    try {
      data = JSON.parse(responseText);
    } catch (parseError) {
      console.error('JSON parse error:', parseError);
      throw new Error(`Invalid JSON response: ${responseText.substring(0, 100)}...`);
    }

    console.log('Parsed data:', data);

    // Clear previous results
    document.getElementById('responseMessage').style.display = 'none';
    document.getElementById('influencersSection').style.display = 'none';
    document.getElementById('theatersSection').style.display = 'none';
    document.getElementById('ledBoardsSection').style.display = 'none';

    // Display session ID if available
    if (data.sessionId) {
      document.getElementById("sessionInfo").innerHTML =
        `<strong>Session ID:</strong> ${data.sessionId}`;
    } else {
      document.getElementById("sessionInfo").innerHTML = '';
    }

    // Check if response contains a message/answer/text (LLM response without data)
    const messageFields = ['message', 'answer', 'text', 'response', 'error', 'content'];
    let hasMessage = false;
    let parsedFromText = false;
    
    for (const field of messageFields) {
      if (data[field] && typeof data[field] === 'string') {
        // Try to parse the string as JSON in case it contains structured data
        try {
          const parsedMessage = JSON.parse(data[field]);
          if (parsedMessage.mediaPlan) {
            // If it contains media plan, populate tables
            populateInfluencers(parsedMessage.mediaPlan.influencers);
            populateTheaters(parsedMessage.mediaPlan.theaters);
            populateLEDBoards(parsedMessage.mediaPlan.ledStreetBoards);
            hasMessage = false;
            break;
          }
        } catch (e) {
          // Not JSON, try to parse as formatted text
          const textData = data[field].replace(/\\n/g, '\n'); // Handle escaped newlines
          
          // Check if it looks like a structured text response
          if (textData.toLowerCase().includes('influencer') || 
              textData.toLowerCase().includes('theater') || 
              textData.toLowerCase().includes('led')) {
            
            const parsedData = parseTextResponse(textData);
            console.log('Parsed from text:', parsedData);
            
            // If we got any data, populate the tables
            if (parsedData.influencers.length > 0 || 
                parsedData.theaters.length > 0 || 
                parsedData.ledStreetBoards.length > 0) {
              populateInfluencers(parsedData.influencers);
              populateTheaters(parsedData.theaters);
              populateLEDBoards(parsedData.ledStreetBoards);
              parsedFromText = true;
              hasMessage = false;
              break;
            }
          }
        }
        
        // If we didn't parse it as structured data, display as message
        if (!parsedFromText) {
          const messageDiv = document.getElementById('responseMessage');
          messageDiv.innerHTML = `
            <div style="background: #f0f7ff; border-left: 4px solid #667eea; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
              <h3 style="color: #667eea; margin-bottom: 10px; font-size: 18px;">📝 Response</h3>
              <p style="color: #555; line-height: 1.6; margin: 0; white-space: pre-wrap;">${data[field].replace(/\\n/g, '\n')}</p>
            </div>
          `;
          messageDiv.style.display = 'block';
          hasMessage = true;
        }
        break;
      }
    }

    // Populate tables if media plan data exists at root level
    if (data.mediaPlan && !parsedFromText) {
      populateInfluencers(data.mediaPlan.influencers);
      populateTheaters(data.mediaPlan.theaters);
      populateLEDBoards(data.mediaPlan.ledStreetBoards);
    } 
    // Also check if influencers, theaters, ledStreetBoards exist directly in data
    else if ((data.influencers || data.theaters || data.ledStreetBoards) && !parsedFromText) {
      populateInfluencers(data.influencers);
      populateTheaters(data.theaters);
      populateLEDBoards(data.ledStreetBoards);
    }
    else if (!hasMessage && !parsedFromText) {
      // If no media plan and no message, show a generic message
      const messageDiv = document.getElementById('responseMessage');
      messageDiv.innerHTML = `
        <div style="background: #fff3cd; border-left: 4px solid #ffc107; padding: 20px; border-radius: 8px; margin-bottom: 20px;">
          <h3 style="color: #856404; margin-bottom: 10px; font-size: 18px;">⚠️ No Media Plan Available</h3>
          <p style="color: #856404; line-height: 1.6; margin: 0;">The response did not contain any media plan data. Please try with different inputs.</p>
        </div>
      `;
      messageDiv.style.display = 'block';
    }

    // Show results
    resultsCard.classList.add("active");

    // Scroll to results
    setTimeout(() => {
      resultsCard.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 100);
  } catch (error) {
    console.error("Full error details:", error);
    
    let errorMsg = "Failed to generate media plan. ";
    
    if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
      errorMsg += "Network error - possible causes:\n" +
                  "1. CORS issue (API doesn't allow requests from this origin)\n" +
                  "2. API server is down or unreachable\n" +
                  "3. Network connection problem\n" +
                  "Check the console (F12) for more details.";
    } else {
      errorMsg += error.message;
    }
    
    showError(errorMsg);
  } finally {
    // Hide loader
    loader.classList.remove("active");
    submitBtn.disabled = false;
  }
});
