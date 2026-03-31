import { useEffect, useState } from "react";
import { axiosInstance } from "../../lib/axios.js";
import { getImageUrl } from "../../lib/imagehelper.js";

function Executives () {
    const [currentViceMayor, setCurrentViceMayor] = useState(null);
    const [currentMunicipalCouncilors, setCurrentMunicipalCouncilors] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
    const fetchExecutiveData = async () => {
        try {
            const [currentVMRes, currentMCRes] = await Promise.all([
                axiosInstance.get("/public/executives/current/vice-mayor"),
                axiosInstance.get("/public/executives/current/municipal-councilor"),
            ]);

            // FIX: access the .data property from API
            setCurrentViceMayor(currentVMRes.data.data);   // current vice mayor object
            setCurrentMunicipalCouncilors(currentMCRes.data.data);      // array of current municipal councilors

        } catch (error) {
            console.error("Error fetching executive data:", error);
        } finally {
            setLoading(false);
        }
    };

        fetchExecutiveData();
    }, []);

    if (loading) {
        return <p className="text-center py-10">Loading...</p>;
    }

    return (
        <>
            {/* CURRENT VICE MAYOR */}
            <section className="py-12">
                <div className="max-w-3xl mx-auto px-4">
                    <h1 className="text-3xl font-bold mb-8 text-center">
                        Office of the Executives
                    </h1>

                    {currentViceMayor && (
                        <div className="flex flex-col md:flex-row items-center bg-white gap-10 shadow-md rounded-2xl p-6">
                            <img
                                src={
                                    currentViceMayor.photo
                                        ? getImageUrl(currentViceMayor.photo)
                                        : "/default.jpg"
                                }
                                alt="Portrait of the Municipal Vice Mayor"
                                className="w-72 h-72 object-cover rounded-xl"
                            />

                            <div>
                                <h2 className="text-2xl font-semibold underline text-center md:text-left">
                                    Hon. {currentViceMayor.fullname}
                                </h2>
                                <p className="text-gray-600 text-center md:text-left">
                                    Municipal Vice Mayor
                                </p>
                                <p className="mt-2 text-center md:text-left">
                                    <strong>Term:</strong> {currentViceMayor.term}
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {/* CURRENT MUNICIPAL COUNCILORS */}
            <section className="py-12 bg-gray-50">
                <div className="max-w-6xl mx-auto px-4">
                    <h3 className="text-2xl font-semibold text-center mb-6">
                         Municipal Councilors
                    </h3>

                    {currentMunicipalCouncilors.length === 0 ? (
                        <p className="text-center text-gray-500">
                            No current municipal councilors found.
                        </p>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                            {currentMunicipalCouncilors.map((councilor, index) => (
                                <div
                                    key={index}
                                    className="bg-white shadow rounded-xl p-4 text-center hover:shadow-lg transition"
                                >
                                    <img
                                        src={
                                            councilor.photo
                                                ? getImageUrl(councilor.photo)
                                                : "/default.jpg"
                                        }
                                        alt={councilor.fullname}
                                        className="w-40 h-40 object-cover mx-auto rounded-lg mb-4"
                                    />

                                    <h4 className="font-medium">
                                        Hon. {councilor.fullname}
                                    </h4>
                                    <p className="text-sm text-gray-600">
                                        {councilor.term}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </section>
        </>
    );
}

export default Executives;

