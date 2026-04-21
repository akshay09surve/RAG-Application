const express = require('express')
const bodyparser = require('body-parser')
const { connectMongoDB } = require('./src/DB/MongoDB')
const { initGridFS } = require('./src/General_config/fileUpload')
const fileRoutes = require('./src/Routes/FileRoute')
const { livenessCheck } = require('./src/Controllers/General')
const app = express()

app.use(express.urlencoded({ extended: false }))
app.use(express.json())
app.use(bodyparser.json())

//Routes
app.get('/liveness', livenessCheck)
app.use('/file', fileRoutes);

async function StartServer() {
    try {        
      let connectionStatus = await connectMongoDB('RAG-Automation-Project')
      let fileUploadLive = await initGridFS(connectionStatus)
        if (connectionStatus && fileUploadLive) {   
            const PORT = 3000
            app.listen(PORT, () => {
                console.log(`Server is running on ${PORT}`)
            })
        }
    } catch (error) {
        console.log(error)
    }
}

if (require.main == module) {
    StartServer()
}