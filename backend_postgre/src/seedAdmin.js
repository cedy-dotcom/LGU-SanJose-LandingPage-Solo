import { prisma } from "./config/db.js"
import bcrypt from 'bcryptjs'

const seed = async () => {
    const existingAdmin = await prisma.admin.findUnique({
        where: {
            username: 'admin'
        }
    })

    if(existingAdmin) return console.log('Account username already exists.');

    const USERNAME = process.env.ADMIN_USERNAME || '';
    const PASSWORD = process.env.ADMIN_PASSWORD || '';

    if(!USERNAME || !PASSWORD){
        console.log("Admin username or password not set in ENV.");
        process.exit(1);
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash('12345678', saltRounds);

    const admin = await prisma.admin.create({
        data: {
            username: USERNAME,
            password: hashedPassword
        }
    })

    console.log('Admin account created succcessfully');
    console.log('ID: ', admin.id);
    
}

seed()
    .catch((error) => {
        console.log('Error seeding in the database', error);
        process.exit(1);
    }).finally(async () => {
        await prisma.$disconnect();
    })