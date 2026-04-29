import { useEffect, useState } from "react";
import { axiosInstance } from "../../lib/axios.js";
import { getImageUrl } from "../../lib/imagehelper.js";

function Legislative () {
    const [currentLegislative, setCurrentLegislative] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
    const fetchLegislativeData = async () => {
        try {
            const currentRes = await axiosInstance.get("/public/legislative/current");

            // FIX: access the .data property from API
            setCurrentLegislative(currentRes.data.data || []);

        } catch (error) {
            console.error("Error fetching legislative data:", error);
        } finally {
            setLoading(false);
        }
    };

        fetchLegislativeData();
    }, []);

    if (loading) {
        return <p className="text-center py-10">Loading...</p>;
    }

    return (
        <>
            {/* CURRENT LEGISLATIVE */}
            <section className="py-12">
                <div className="max-w-6xl mx-auto px-4">
                    <h1 className="text-3xl font-bold mb-8 text-center">
                        Office of the Legislative
                    </h1>

                    {currentLegislative.length === 0 ? (
                        <p className="text-center text-gray-500">
                            No current legislative members found.
                        </p>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                            {currentLegislative.map((legislator, index) => (
                                <div
                                    key={index}
                                    className="bg-white shadow rounded-xl p-6 text-center hover:shadow-lg transition"
                                >
                                    <img
                                        src={
                                            legislator.photo
                                                ? getImageUrl(legislator.photo)
                                                : "/default.jpg"
                                        }
                                        alt={legislator.fullname}
                                        className="w-48 h-48 object-cover mx-auto rounded-lg mb-4"
                                    />

                                    <h4 className="text-lg font-semibold">
                                        Hon. {legislator.fullname}
                                    </h4>
                                    <p className="text-sm text-gray-600 mb-1">
                                        {legislator.position}
                                    </p>
                                    <p className="text-sm text-gray-500">
                                        <strong>Term:</strong> {legislator.term}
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

export default Legislative;
