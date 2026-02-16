
function OfficeOTMayor () {
    return (
        <>

            {/*current mayor section*/}
            <section className="py-12">
                <div className="max-w-3xl mx-auto px-4">
                    <h1 className="text-3xl font-bold mb-8 text-center">
                        Office of the Mayor
                    </h1>

                    <div className="flex flex-col md:flex-row items-center bg-white gap-10 shadow-md rounded-2xl p-6">
                        <img 
                            src="src/assets/test.jpg"
                            alt="Portrait of the Municipal Mayor"
                            className="w-72 h-72 object-cover rounded-xl"
                        />
                        
                        <div >
                            <h2 className="text-2xl font-semibold underline">
                                Hon. John Cedrick M. Delena
                            </h2>
                            <p className="text-gray-600 text-center">Municipal Mayor</p>
                            <p className="mt-2"><strong>Term:</strong> 2025-current</p>
                        </div>
                    </div>
                </div>
            </section>

            {/*Past Mayors Section*/}
            <section className="py-12 bg-gray-50">
                <div className="max-w-6xl mx-auto px-4">
                    <h3 className="text-2xl font-semibold text-center mb-6">
                        Former Municipal Mayor
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                        <div className="bg-white shadow rounded-xl p-4 text-center">
                            <img 
                                src="src/assets/test.jpg"
                                alt="Former Mayor Portrait"
                                className="w-40 h-40 object-cover mx-auto rounded-lg mb-4"
                            />

                            <h4 className="font-medium"> Hon. Alvin Pulla</h4>
                            <p className="text-sm text-gray 600">2020-2022</p>
                        </div>

                         <div className="bg-white shadow rounded-xl p-4 text-center">
                            <img 
                                src="src/assets/test.jpg"
                                alt="Former Mayor Portrait"
                                className="w-40 h-40 object-cover mx-auto rounded-lg mb-4"
                            />

                            <h4 className="font-medium"> Hon. Alvin Pulla</h4>
                            <p className="text-sm text-gray 600">2020-2022</p>
                        </div>
                    </div>
                </div>
            </section>

        </>
    )
}

export default OfficeOTMayor;