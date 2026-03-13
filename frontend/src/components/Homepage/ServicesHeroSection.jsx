function ServicesHeroSection() {
  return (
    <section className="ServicesHeroSection-section w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 bg-gray-100 rounded-lg">
      <h2 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 text-center">
        ServicesHeroSection
      </h2>
      <p className="text-center text-sm sm:text-base mb-4 sm:mb-6">
        Welcome to our website! We are dedicated to providing the best service possible.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6">
        
        <div className="bg-white shadow-md rounded-xl p-3 sm:p-4 text-center">
          <img 
            src="src/assets/react.svg" 
            alt="Icon" 
            className="w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-lg mb-3 sm:mb-4"
          />
          <h4 className="font-medium text-sm sm:text-base">Service 1</h4>
        </div>

        <div className="bg-white shadow-md rounded-xl p-3 sm:p-4 text-center">
          <img 
            src="src/assets/react.svg" 
            alt="Icon" 
            className="w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-lg mb-3 sm:mb-4"
          />
          <h4 className="font-medium text-sm sm:text-base">Service 2</h4>
        </div>

        <div className="bg-white shadow-md rounded-xl p-3 sm:p-4 text-center">
          <img 
            src="src/assets/react.svg" 
            alt="Icon" 
            className="w-16 h-16 sm:w-20 sm:h-20 mx-auto rounded-lg mb-3 sm:mb-4"
          />
          <h4 className="font-medium text-sm sm:text-base">Service 3</h4>
        </div>

      </div>
    </section>
  )
}

export default ServicesHeroSection;