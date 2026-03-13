// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";

const officials = {
  punong: {
    role: "Punong Barangay",
    members: [{ name: "Juan Dela Cruz", image: "src/assets/Mayor.png" }],
  },

  kagawad: {
    role: "Sangguniang Barangay Members",
    members: [
      { name: "Ana Santos", image: "src/assets/Mayor.png" },
      { name: "Pedro Reyes", image: "/images/member2.jpg" },
      { name: "Maria Lopez", image: "/images/member3.jpg" },
      { name: "Luis Gomez", image: "/images/member4.jpg" },
      { name: "Cecilia Cruz", image: "/images/member5.jpg" },
      { name: "Ramon Tan", image: "/images/member6.jpg" },
      { name: "Liza Navarro", image: "/images/member7.jpg" },
    ],
  },

  special: {
    role: "SK Chairperson",
    members: [{ name: "Oscar Lim", image: "/images/member-special.jpg" }],
  },

  secretary: {
    role: "Barangay Secretary",
    members: [{ name: "Gloria Reyes", image: "/images/secretary.jpg" }],
  },
};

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
          src={image}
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

const BrgyOfficials = () => {
  return (
    <div className="bg-gray-100 min-h-screen py-10 sm:py-14 px-4">

      <div className="max-w-6xl mx-auto">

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
          justify-center
          items-center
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
        </div>

      </div>
    </div>
  );
};

export default BrgyOfficials;