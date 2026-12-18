function authorize(allowedRole){
    return function main(req, res, next){
        // if (!allowedRole){
        //     return console.log('allowedRole is not defined')
        // }
        // if (req.user.role !== allowedRole){
        //     return res.status(403).json({'error':"You cant access that"})
        // }
        console.log('you shall pass my boy')
        next()
    }
}
module.exports = authorize