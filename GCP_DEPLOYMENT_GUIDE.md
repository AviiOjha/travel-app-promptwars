# Google Cloud Platform Deployment Guide

Follow these exact steps in your Google Cloud Console to deploy the **Adaptive AI Travel Copilot**!

## 1. Open Google Cloud Shell
1. Go to your [Google Cloud Console](https://console.cloud.google.com).
2. Ensure you have the `travel-app-promptwars` project selected in the top left dropdown.
3. Click on the **Activate Cloud Shell** icon (it looks like `>_`) in the top right corner of the navigation bar.

## 2. Set Up the Project
In the Cloud Shell terminal, run these commands to set your project and enable the necessary APIs (Cloud SQL, Cloud Run, Artifact Registry, and Cloud Build):

```bash
gcloud config set project travel-app-promptwars
gcloud services enable sqladmin.googleapis.com run.googleapis.com artifactregistry.googleapis.com cloudbuild.googleapis.com
```

## 3. Clone Your Code to Cloud Shell
Since your code is on your local Windows machine, the easiest way to deploy it is to either push it to GitHub and clone it in Cloud Shell, or use the Cloud Shell Editor's upload feature:
1. Click the **Open Editor** button in the Cloud Shell toolbar.
2. Drag and drop your entire `prompt-wars` folder into the left file explorer sidebar.
3. Once uploaded, click **Open Terminal** to get back to the command line and `cd` into the folder:
```bash
cd prompt-wars
```

## 4. Create the Cloud SQL Database (MySQL)
Run the following command to create a MySQL 8.0 instance. (This will take about 5-10 minutes to complete).

```bash
gcloud sql instances create travel-db-instance \
  --database-version=MYSQL_8_0 \
  --tier=db-f1-micro \
  --region=us-central1
```

Once the instance is created, set a password for the `root` user (replace `YOUR_SECURE_PASSWORD` with a real password):

```bash
gcloud sql users set-password root \
  --host=% \
  --instance=travel-db-instance \
  --password=YOUR_SECURE_PASSWORD
```

Now, create the database:
```bash
gcloud sql databases create travel_copilot --instance=travel-db-instance
```

**Get your Instance Connection Name:**
Run this command and copy the `connectionName` (it looks like `travel-app-promptwars:us-central1:travel-db-instance`):
```bash
gcloud sql instances describe travel-db-instance --format="value(connectionName)"
```

## 5. Deploy the Spring Boot Backend
We will use Cloud Build to build the Docker image and Cloud Run to deploy it. Make sure you are in the `prompt-wars` directory.

Run the following command, making sure to replace `<YOUR_DB_CONNECTION_NAME>`, `<YOUR_DB_PASSWORD>`, and `<YOUR_GEMINI_API_KEY>` with your actual values:

```bash
cd backend

gcloud run deploy travel-backend \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --add-cloudsql-instances <YOUR_DB_CONNECTION_NAME> \
  --set-env-vars DB_URL="jdbc:mysql:///travel_copilot?cloudSqlInstance=<YOUR_DB_CONNECTION_NAME>&socketFactory=com.google.cloud.sql.mysql.SocketFactory&useSSL=false" \
  --set-env-vars DB_USER="root" \
  --set-env-vars DB_PASSWORD="<YOUR_DB_PASSWORD>" \
  --set-env-vars GEMINI_API_KEY="<YOUR_GEMINI_API_KEY>"
```

**Note**: When prompted, accept the default prompts (e.g. enabling Artifact Registry).
Once finished, Cloud Run will output a **Service URL** (e.g. `https://travel-backend-xyz-uc.a.run.app`). **Copy this URL!**

## 6. Deploy the React Frontend
Now, let's deploy the frontend and tell it to talk to the backend.

```bash
cd ../frontend

gcloud run deploy travel-frontend \
  --source . \
  --region us-central1 \
  --allow-unauthenticated \
  --set-build-env-vars VITE_API_URL="<YOUR_BACKEND_SERVICE_URL>"
```
*Make sure to replace `<YOUR_BACKEND_SERVICE_URL>` with the URL you copied from Step 5.*

## 7. You're Live! 🚀
Once the frontend deployment finishes, it will output a final Service URL. Click that URL to view your live Adaptive AI Travel Copilot on the internet!
