import { useEffect, useState } from "react";
import { axiosInstance } from "../../lib/axios.js";
import { getImageUrl } from "../../lib/imagehelper.js";

function OfficeOTMayor() {
    const [currentMayor, setCurrentMayor] = useState(null);
    const [formerMayors, setFormerMayors] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
    const fetchMayorData = async () => {
        try {
            const [currentRes, pastRes] = await Promise.all([
                axiosInstance.get("/public/mayor/current"),
                axiosInstance.get("/public/mayor/past"),
            ]);

            // FIX: access the .data property from API
            setCurrentMayor(currentRes.data.data);   // current mayor object
            setFormerMayors(pastRes.data.data);      // array of past mayors

        } catch (error) {
            console.error("Error fetching mayor data:", error);
        } finally {
            setLoading(false);
        }
    };

        fetchMayorData();
    }, []);

    if (loading) {
        return <p className="text-center py-10">Loading...</p>;
    }

    return (
        <>
            {/* CURRENT MAYOR */}
            <section className="py-12">
                <div className="max-w-3xl mx-auto px-4">
                    <h1 className="text-3xl font-bold mb-8 text-center">
                        Office of the Mayor
                    </h1>

                    {currentMayor && (
                        <div className="flex flex-col md:flex-row items-center bg-white gap-10 shadow-md rounded-2xl p-6">
                            <img
                                src={
                                    currentMayor.photo
                                        ? getImageUrl(currentMayor.photo)
                                        : "/default.jpg"
                                }
                                alt="Portrait of the Municipal Mayor"
                                className="w-72 h-72 object-cover rounded-xl"
                            />

                            <div>
                                <h2 className="text-2xl font-semibold underline text-center md:text-left">
                                    Hon. {currentMayor.fullname}
                                </h2>
                                <p className="text-gray-600 text-center md:text-left">
                                    Municipal Mayor
                                </p>
                                <p className="mt-2 text-center md:text-left">
                                    <strong>Term:</strong> {currentMayor.term}
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            </section>

            {/* FORMER MAYORS */}
            <section className="py-12 bg-gray-50">
                <div className="max-w-6xl mx-auto px-4">
                    <h3 className="text-2xl font-semibold text-center mb-6">
                        Former Municipal Mayor
                    </h3>

                    {formerMayors.length === 0 ? (
                        <p className="text-center text-gray-500">
                            No former mayors found.
                        </p>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                            {formerMayors.map((mayor, index) => (
                                <div
                                    key={index}
                                    className="bg-white shadow rounded-xl p-4 text-center hover:shadow-lg transition"
                                >
                                    <img
                                        src={
                                            mayor.photo
                                                ? getImageUrl(mayor.photo)
                                                : "/default.jpg"
                                        }
                                        alt={mayor.fullname}
                                        className="w-40 h-40 object-cover mx-auto rounded-lg mb-4"
                                    />

                                    <h4 className="font-medium">
                                        Hon. {mayor.fullname}
                                    </h4>
                                    <p className="text-sm text-gray-600">
                                        {mayor.term}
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

export default OfficeOTMayor;