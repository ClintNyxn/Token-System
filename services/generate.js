const getMeal = require("./utils/getMeal")
const qrcode = require('qrcode')

function handleGenerate(req,res){

    if (!getMeal().currentMeal){
        return res.status(400).json({"message":"Not meal time yet","nextMeal":getMeal().nextMeal})
    }

    const {currentMeal, currentDate, currentTime,} = getMeal()
    
    const qrInfo = {
        urn: req.user.urn,
        meal: currentMeal,
        time: currentTime,
        date: currentDate,
    }

    res.status(200).json({"message":"qr generated", qr})
}

module.exports = handleGenerate