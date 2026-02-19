import { Link } from "react-router-dom"

function Services (){
    return (
        <>

        <div className="w-full max-w-6xl mx-auto px-6 py-12 gap-4">
            <h1 className="text-4xl font-bold mb-8 text-center">Services</h1>
            
            <Link to="/OnlineServices">
                <div className="bg-white rounded-2xl px-12 py-2 my-5 border">
                    <h4 className="text-lg font-bold">Online Services <span>{"- >"}</span></h4>
                </div>
            </Link>

            <Link to="/SocialServices">
            <div className="bg-white rounded-2xl px-12 py-2 my-5 border">
                <h4 className="text-lg font-bold">Social Services <span>{"- >"}</span></h4>
            </div>
            </Link>

            <Link to="/CivilRegistryServices">
            <div className="bg-white rounded-2xl px-12 py-2 my-5 border">
                <h4 className="text-lg font-bold">Civil Registry Services <span>{"- >"}</span></h4>
            </div>
            </Link>

            <div className="bg-white rounded-2xl px-12 py-2 my-5 border">
                <h4 className="text-lg font-bold">Career Opportunities <span>{"- >"}</span></h4>
            </div>
                     
        </div>
    
        </>
    );
}

export default Services;