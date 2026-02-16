import { Link } from "react-router-dom"

function Services (){
    return (
        <>

        <div className="w-full max-w-6xl mx-auto px-6 py-12 gap-4">
            <h1 className="text-3xl font-bold mb-8 text-center">Services</h1>
            
            <Link to="/OnlineServices">
                <div className="bg-white rounded-2xl px-12 py-2 my-5 border">
                    <h4 className="text-md font-bold">Online Services</h4>
                </div>
            </Link>

            <Link to="/SocialServices">
            <div className="bg-white rounded-2xl px-12 py-2 my-5 border">
                <h4 className="text-md font-bold">Social Services</h4>
            </div>
            </Link>
            <div className="bg-white rounded-2xl px-12 py-2 my-5 border">
                <h4 className="text-md font-bold">Civil Registry Services</h4>
            </div>

            <div className="bg-white rounded-2xl px-12 py-2 my-5 border">
                <h4 className="text-md font-bold">Career Opportunities</h4>
            </div>
                     
        </div>
    
        </>
    );
}

export default Services;