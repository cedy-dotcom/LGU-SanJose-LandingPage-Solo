function ServicesHeroSection () {
  return (
    <section className="ServicesHeroSection-section w-full max-w-6xl mx-auto px-6 py-12 bg-gray-100 rounded-lg">
        <h2 className="text-4xl font-bold mb-8 text-center">
            ServicesHeroSection
        </h2>
      <p className="text-center mb-6">Welcome to our website! We are dedicated to providing the best service possible.</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3 gap-6">

        <div className="bg-white shadow-md rounded-xl p-4 text-center">
         <img 
         src="src/assets/react.svg" 
         alt="Icon" 
         className="w-20 h-20 mx-auto rounded-lg mb-4"
         />
         <h4 className="font-medium">Service 1</h4>
         </div>

         <div className="bg-white shadow-md rounded-xl p-4 text-center">
         <img 
         src="src/assets/react.svg" 
         alt="Icon" 
         className="w-20 h-20 mx-auto rounded-lg mb-4"
         />
         <h4 className="font-medium">Service 2</h4>
         </div>

         <div className="bg-white shadow-md rounded-xl p-4 text-center">
         <img 
         src="src/assets/react.svg" 
         alt="Icon" 
         className="w-20 h-20 mx-auto rounded-lg mb-4"
         />
         <h4 className="font-medium">Service 2</h4>
         </div>
      </div>
    </section>
  )
}

export default ServicesHeroSection;