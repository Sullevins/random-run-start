🏃‍♂️ Random Run Start App

A small web app that generates a random coordinate within a specified distance from your home location, designed to help runners start from new places nearby.
The app outputs a Google Maps link you can open directly on your phone.

🌍 Features

Choose a fixed home location (latitude & longitude).

Set a maximum distance (in kilometers).

Generates a random coordinate within that range.

Opens directly in Google Maps for easy navigation.

Works offline if you install it on your phone.

⚙️ How It Works

You define:

Your home coordinates

A radius (e.g., 2 km)

The app randomly picks a coordinate within that circle.

It generates a link like:

https://www.google.com/maps?q=56.1435,9.5852


You click the link to open it in Google Maps and start your run from there.

🧩 Setup Instructions
Step 1: Get the Code

Clone or download this project folder.

git clone https://github.com/yourusername/random-run-start.git
cd random-run-start

Step 2: Customize Your Home Location

Open index.html and find this section:

// Set your home location here
const home = { lat: 56.143, lng: 9.585 }; // Example: Bryrup
const maxDistanceKm = 2; // Maximum distance from home


Replace those numbers with your actual coordinates.
(You can find them by right-clicking your home in Google Maps → “What’s here?”)

📱 Run It on Your Phone (without PC)
Option 1: Host for Free (Recommended)

Go to https://netlify.com
 or https://vercel.com

Create a free account

Upload this folder (just drag & drop)

It will give you a public link like:

https://randomrun.netlify.app


Open that link on your phone and add it to your home screen for instant access.

Option 2: Local App on Your Phone

If you prefer having the app offline:

Zip the folder and transfer it to your phone.

Open index.html in your phone browser (Chrome or Firefox).

Add the page to your home screen → it’ll behave like an installed app.

🧠 How the Math Works

To pick a random coordinate in a circle:

const radius = Math.random() * maxDistanceKm / 111; // 1° ≈ 111 km
const angle = Math.random() * 2 * Math.PI;
const newLat = home.lat + radius * Math.cos(angle);
const newLng = home.lng + radius * Math.sin(angle) / Math.cos(home.lat * Math.PI / 180);


This ensures the new coordinate is randomly distributed inside the circle.

💡 Future Ideas

Add a map preview before opening Google Maps.

Add a save favorite spots feature.

Use GPS to detect home automatically.

Add “run length” suggestions based on terrain or routes.

🧑‍💻 Author

Mikkel Pilskov
Made with curiosity, caffeine, and a love for running.
