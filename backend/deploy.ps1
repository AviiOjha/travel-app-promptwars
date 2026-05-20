$env:CLOUDSDK_PYTHON = "d:\E drive\Programming\prompt-wars\gcloud\google-cloud-sdk\platform\bundledpython\python.exe"
$gcloud = "d:\E drive\Programming\prompt-wars\gcloud\google-cloud-sdk\bin\gcloud.cmd"
$dbUrl = "jdbc:mysql:///travel_copilot?cloudSqlInstance=travel-app-promptwars:us-central1:travel-db-instance&socketFactory=com.google.cloud.sql.mysql.SocketFactory&useSSL=false"
& $gcloud run deploy travel-backend --source . --region us-central1 --env-vars-file env.yaml --quiet
