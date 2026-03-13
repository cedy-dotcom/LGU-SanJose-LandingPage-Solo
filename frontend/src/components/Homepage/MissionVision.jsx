// eslint-disable-next-line no-unused-vars
import { motion } from "framer-motion";

function MissionVision() {
  return (
    <section>
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Animated Section Title */}
        <motion.h1
          className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 text-center"
          initial={{ opacity: 0, y: -50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.7 }}
        >
          Mission and Vision
        </motion.h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-8">
          
          {/* Mission Box */}
          <motion.div
            className="bg-white rounded-xl shadow-md p-4 sm:p-8 border-l-4 border-blue-600"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.7 }}
          >
            <h2 className="text-lg sm:text-2xl font-bold mb-2 sm:mb-4 text-blue-700">
              Mission
            </h2>
            <p className="text-gray-700 text-sm sm:text-base leading-relaxed">
              The Municipal Government of San Jose shall promote the general welfare 
              of its people through the effective delivery 
              of basic services with a strong political will full 
              and Multi-Sectoral participation development of tourism 
              and Agro-Industrial sectors under an atmosphere of peace and sustainable prosperity.
            </p>
          </motion.div>

          {/* Vision Box */}
          <motion.div
            className="bg-white rounded-xl shadow-md p-4 sm:p-8 border-l-4 border-green-600"
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: false, amount: 0.3 }}
            transition={{ duration: 0.7 }}
          >
            <h2 className="text-lg sm:text-2xl font-bold mb-2 sm:mb-4 text-green-700">
              Vision
            </h2>
            <p className="text-gray-700 text-sm sm:text-base leading-relaxed">
              A Premier food basket and tourism destination 
              with empowered and peace-loving San Josenians living in a modern infrastructure 
              and ecologically- adaptive environment sustained by a fully developed and dynamic economy, 
              and nurtured by God-centered and proactive leaders.
            </p>
          </motion.div>

        </div>
      </div>
    </section>
  );
}

export default MissionVision;