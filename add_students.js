const prisma = require("./lib/prisma")
const students = require("./data/students.json")

async function main(){
    const added = await prisma.students.createMany({
        data: students,
        skipDuplicates:true
    })
    console.log(added.count + " students added to students database")
    
}
main()
.catch(console.error)
.finally( async ()=>{await prisma.$disconnect()})