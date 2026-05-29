const express = require('express')
const multer = require('multer')
const fs = require('fs')
const minioClient = require('./minioClient')

const router = express.Router()

const upload = multer({ dest: 'uploads/' })

router.post('/upload', upload.single('arquivo'), async (req, res) => {

    const file = req.file

    await minioClient.fPutObject(
        'arquivos',
        file.originalname,
        file.path
    )

    fs.unlinkSync(file.path)

    res.json({
        mensagem: 'Arquivo enviado com sucesso'
    })
})

router.get('/arquivos', async (req, res) => {

    const arquivos = []

    const stream = minioClient.listObjects('arquivos', '', true)

    stream.on('data', obj => {
        arquivos.push(obj.name)
    })

    stream.on('end', () => {
        res.json(arquivos)
    })
})

module.exports = router