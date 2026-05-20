$env:CLOUDSDK_PYTHON = "d:\E drive\Programming\prompt-wars\gcloud\google-cloud-sdk\platform\bundledpython\python.exe"
$gcloud = "d:\E drive\Programming\prompt-wars\gcloud\google-cloud-sdk\bin\gcloud.cmd"
$backendUrl = "https://travel-backend-790369122151.us-central1.run.app"

& $gcloud run deploy travel-frontend --source . --region us-central1 --allow-unauthenticated --set-build-env-vars VITE_API_URL=$backendUrl --quiet
