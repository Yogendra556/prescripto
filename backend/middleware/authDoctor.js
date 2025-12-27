import jwt from 'jsonwebtoken'


const authDoctor = async(req,res,next)=>{
    
try {
    const {dtoken} = req.headers
    if(!dtoken){
        return res.json({success:false,message:"Invalid token"})
    }
    const decodedToken = jwt.verify(dtoken,process.env.JWT_SECRET)
    req.docId = decodedToken.id
    
    next()
} catch (error) {
    console.log(error.message)
    res.json({message:error.message})
}
}
export default authDoctor