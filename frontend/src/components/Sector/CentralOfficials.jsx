// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { axiosInstance } from "../../lib/axios.js";
import { getImageUrl } from "../../lib/imagehelper.js";

const container = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.2,
    },
  },
};

const cardAnimation = {
  hidden: { opacity: 0, y: 40 },
  show: { opacity: 1, y: 0 },
};

const OfficialCard = ({ name, image }) => {
  return (
    <motion.div
      variants={cardAnimation}
      transition={{ duration: 0.5 }}
      className="
      flex flex-col items-center
      bg-white
      rounded-xl
      shadow-md
      border-t-4 border-blue-500
      w-full
      max-w-50 sm:max-w-55 md:max-w-60
      p-4 sm:p-5 md:p-6
      "
    >
      <div className="bg-gray-100 p-2 rounded-full mb-3 sm:mb-4">
        <img
          src={image ? getImageUrl(image) : "src/assets/Mayor.png"}
          alt={name}
          className="
          w-20 h-20
          sm:w-24 sm:h-24
          md:w-28 md:h-28
          lg:w-32 lg:h-32
          rounded-full
          object-cover
          border-4 border-white
          shadow-sm
          "
        />
      </div>

      <h3
        className="
        text-center
        font-semibold
        text-gray-800
        text-sm
        sm:text-base
        md:text-lg
        "
      >
        {name}
      </h3>
    </motion.div>
  );
};

const SectionTitle = ({ children }) => (
  <motion.h2
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: false }}
    transition={{ duration: 0.5 }}
    className="
    text-center
    font-bold
    text-gray-800
    mb-6 sm:mb-8
    text-lg
    sm:text-xl
    md:text-2xl
    relative
    "
  >
    {children}

    <span
      className="
      block
      w-12 sm:w-16
      h-1
      bg-blue-500
      mx-auto
      mt-2 sm:mt-3
      rounded
      "
    />
  </motion.h2>
);

const CentralPublicOfficials = () => {
  const { barangayId } = useParams();
  const navigate = useNavigate();
  const [officials, setOfficials] = useState({
    punong: { role: "Punong Barangay", members: [] },
    kagawad: { role: "Sangguniang Barangay Members", members: [] },
    special: { role: "SK Chairperson", members: [] },
    secretary: { role: "Barangay Secretary", members: [] },
    treasurer: { role: "Barangay Treasurer", members: [] },
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!barangayId) return;

    const fetchOfficials = async () => {
      try {
        setLoading(true);
        setError(null);

        // Helper function to get full name from either fullname or firstname/lastname
        const getFullName = (official) => {
          if (official.fullname) return official.fullname;
          if (official.firstname && official.lastname) return `${official.firstname} ${official.lastname}`;
          return "Unknown";
        };

        // Fetch officers for this specific barangay
        let captain = null;
        let councilors = [];
        let secretary = null;
        let skChairman = null;
        let treasurer = null;

        try {
          const response = await axiosInstance.get(`/public/barangay/officials/${barangayId}`);
          const allOfficials = response.data.data || [];
          
          // Filter officials by position
          captain = allOfficials.find(o => o.position === "CAPTAIN") || null;
          councilors = allOfficials.filter(o => o.position === "COUNCILOR") || [];
          secretary = allOfficials.find(o => o.position === "SECRETARY") || null;
          skChairman = allOfficials.find(o => o.position === "SK_CHAIRMAN") || null;
          treasurer = allOfficials.find(o => o.position === "TREASURER") || null;

          console.log("Officials for barangay:", allOfficials);
        } catch (err) {
          console.log("Error fetching officials:", err.response?.data?.message);
        }

        setOfficials({
          punong: {
            role: "Punong Barangay",
            members: captain ? [{ name: getFullName(captain), image: captain.photo }] : [],
          },
          kagawad: {
            role: "Sangguniang Barangay Members",
            members: councilors.map((c) => ({
              name: getFullName(c),
              image: c.photo,
            })) || [],
          },
          special: {
            role: "SK Chairperson",
            members: skChairman ? [{ name: getFullName(skChairman), image: skChairman.photo }] : [],
          },
          secretary: {
            role: "Barangay Secretary",
            members: secretary ? [{ name: getFullName(secretary), image: secretary.photo }] : [],
          },
          treasurer: {
            role: "Barangay Treasurer",
            members: treasurer ? [{ name: getFullName(treasurer), image: treasurer.photo }] : [],
          },
        });

        setLoading(false);
      } catch (err) {
        console.error("Error fetching officials:", err.response?.data || err.message);
        setError("Failed to load officials");
        setLoading(false);
      }
    };

    fetchOfficials();
  }, [barangayId]);

  return (
    <div className="bg-gray-100 min-h-screen py-10 sm:py-14 px-4">
      {loading ? (
        <div className="max-w-6xl mx-auto flex justify-center items-center min-h-screen">
          <p className="text-gray-600 text-lg">Loading officials...</p>
        </div>
      ) : error ? (
        <div className="max-w-6xl mx-auto flex justify-center items-center min-h-screen">
          <p className="text-red-600 text-lg">{error}</p>
        </div>
      ) : (
        <>
      <div className="max-w-6xl mx-auto">

        {/* Back Button */}
        <div className="mb-8">
          <button
            onClick={() => navigate(-1)}
            className="
              px-5 py-2
              text-sm sm:text-base
              bg-blue-600 text-white
              rounded-lg
              hover:bg-blue-700
              transition
              font-semibold
            "
          >
            ← Back
          </button>
        </div>

        {/* Main Title */}
        <motion.h1
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: false }}
          transition={{ duration: 0.6 }}
          className="text-center font-bold text-gray-900 mb-12 sm:mb-16 text-2xl sm:text-3xl md:text-4xl"
        >
          Barangay Officials
        </motion.h1>

        {/* Punong Barangay */}
        <div className="mb-16 sm:mb-20">
          <SectionTitle>{officials.punong.role}</SectionTitle>

          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: false }}
            className="flex justify-center"
          >
            {officials.punong.members.map((member, i) => (
              <OfficialCard key={i} {...member} />
            ))}
          </motion.div>
        </div>

        {/* Kagawads */}
        <div className="mb-16 sm:mb-20">
          <SectionTitle>{officials.kagawad.role}</SectionTitle>

          <motion.div
            variants={container}
            initial="hidden"
            whileInView="show"
            viewport={{ once: false }}
            className="
            grid
            grid-cols-2
            sm:grid-cols-3
            md:grid-cols-3
            lg:grid-cols-4
            gap-6 sm:gap-8
            justify-items-center
            "
          >
            {officials.kagawad.members.map((member, i) => (
              <OfficialCard key={i} {...member} />
            ))}
          </motion.div>
        </div>

        {/* Bottom Officials */}
        <div
          className="
          flex
          flex-col
          sm:flex-row
          flex-wrap
          justify-center
          items-start
          gap-10 sm:gap-14
          "
        >
          <div className="flex flex-col items-center">
            <SectionTitle>{officials.special.role}</SectionTitle>

            <motion.div
              variants={container}
              initial="hidden"
              whileInView="show"
              viewport={{ once: false }}
            >
              {officials.special.members.map((member, i) => (
                <OfficialCard key={i} {...member} />
              ))}
            </motion.div>
          </div>

          <div className="flex flex-col items-center">
            <SectionTitle>{officials.secretary.role}</SectionTitle>

            <motion.div
              variants={container}
              initial="hidden"
              whileInView="show"
              viewport={{ once: false }}
            >
              {officials.secretary.members.map((member, i) => (
                <OfficialCard key={i} {...member} />
              ))}
            </motion.div>
          </div>

          <div className="flex flex-col items-center">
            <SectionTitle>{officials.treasurer.role}</SectionTitle>

            <motion.div
              variants={container}
              initial="hidden"
              whileInView="show"
              viewport={{ once: false }}
            >
              {officials.treasurer.members.map((member, i) => (
                <OfficialCard key={i} {...member} />
              ))}
            </motion.div>
          </div>
        </div>

      </div>
        </>
      )}
    </div>
  );
};

export default CentralPublicOfficials;