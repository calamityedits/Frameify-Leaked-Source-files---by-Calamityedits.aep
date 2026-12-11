-- Give calamityedits.aep Credits for the files if used for your own site.


Preview: https://frameify-apppages.vercel.app/
# How to Run Frameify Locally

Follow these steps to run Frameify on your own computer.

## 1. Download the project
1. Open the GitHub repository.
2. Click **Code → Download ZIP**.
3. Extract the ZIP somewhere on your computer.
4. Open the extracted project folder.

## 2. Install Node.js
Download and install the latest LTS version of Node.js:

https://nodejs.org/

Restart your terminal after installation.

## 3. Open the project
1. Open the project folder.
2. Click the address bar in File Explorer.
3. Type `cmd` and press Enter.

## 4. Start the local server

Run:

```cmd
npx serve -l 3000
```

If prompted to install `serve`, type `y` and press Enter.

## 5. Open Frameify

Open your browser and visit:

http://localhost:3000

Frameify should now be running locally on your computer.

## 6. Stop the server

When you're finished, return to the Command Prompt and press:

`CTRL + C`

This stops the local server.

---

**Troubleshooting**

- If the page doesn't load, make sure the server is running.
- If port 3000 is already in use, try `npx serve -l 3001` and visit `http://localhost:3001`.
- If files are missing, make sure you extracted the entire project ZIP before starting the server.
  
