const livenessCheck = (req, res) => {
  try {    
    res.status(200).send({
        code: 200,
        Message: 'Application is live',
        Time: new Date()
    })
  } catch (error) {
    res.status(400).send({
        code: 400,
        Message: error.message,
        error,
        Time: new Date()
    })
  }
}

module.exports = {livenessCheck}