import { useNavigate } from "react-router-dom";

function CentralSector() {
  const navigate = useNavigate();
  return (
    <>
      <div className="w-full flex justify-center mt-6 sm:mt-8 md:mt-10 px-4">
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gray-800 text-center">
          Central Sector
        </h1>
      </div>

      <section className="py-6 px-4 sm:px-6 md:px-6 grid grid-cols-1 md:grid-cols-2 gap-12 max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row bg-white shadow-md hover:shadow-xl rounded-2xl p-6 gap-6">
          
          <figure className="flex flex-col items-center text-center">
            <img 
              src="src/assets/Mayor.png"
              alt="Portrait of the Municipal Mayor"
              className="
                w-40 h-40 
                sm:w-52 sm:h-52 
                md:w-60 md:h-60 
                object-cover rounded-xl
              "
            />

            <figcaption className="mt-3 text-center px-2 sm:px-0">
                {/* Name */}
                <p className="font-semibold text-base sm:text-lg md:text-xl text-gray-700 leading-tight">
                     Hon. Alvin Pogi
                </p>
                {/* Location */}
                <a
                  href="https://maps.app.goo.gl/2Jatz4s1JhwNUKv5A"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-gray-500 hover:text-blue-500 transition flex items-center justify-center gap-1 sm:gap-1.5 text-xs sm:text-sm italic"
                >
                  <i className="text-xs sm:text-sm md:text-base"></i>
                  View Location
                </a>
            </figcaption>
          </figure>

          <div className="flex flex-col flex-1 w-full">         
            <h2 className="
              text-2xl 
              sm:text-3xl 
              md:text-4xl 
              font-bold 
              text-center 
              mb-4
            ">
              Danlog
            </h2>
            
              <ul className="list-disc list-inside space-y-1">
                <li>jsshd</li>
                <li>haghs</li>
              </ul>

              <div className="mt-auto flex justify-center md:justify-end">
                <button
                  onClick={() => navigate("/BrgyOfficials")}
                  className="
                    px-5 py-2 
                    text-sm sm:text-base
                    bg-blue-600 text-white 
                    rounded-lg 
                    hover:bg-blue-700 
                    transition
                  "
                >
                  Officials
                </button>
              </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default CentralSector;