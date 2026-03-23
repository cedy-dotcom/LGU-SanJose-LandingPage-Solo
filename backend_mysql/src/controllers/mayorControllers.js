import { prisma } from "../config/db.js";
import fs from "fs";
import path from "path";

const getMayors = async (req, res) => {
    try {
    const mayors = await prisma.mayor.findMany();

    res.json({
      message: "Success",
      data: mayors
    });

  } catch (error) {
    console.error("Error in getMayor:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getPastMayors = async (req, res) => {
    try {

        const mayors = await prisma.mayor.findMany({
            where: {
                status: "PAST"
            }
        });

        if (mayors.length === 0) {
            return res.status(404).json({ message: "No past mayors found" });
        }

        res.status(200).json({
            message: "Success",
            data: mayors
        });
        
    } catch (error) {
        console.error("Error in getPastMayors:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

const getCurrentMayor = async (req, res) => {
    try {
        
        const mayor = await prisma.mayor.findFirst({
            where: {
                status: "CURRENT"
            }
        });
        if (!mayor) {
            return res.status(404).json({ message: "No current mayor found" });
        }
        res.json({
            message: "Success",
            data: mayor
        });
    } catch (error) {
        console.error("Error in getCurrentMayor:", error);
        res.status(500).json({ message: "Internal server error" });
    }
}

const addMayor = async (req, res) => {
  const { fullname, startedAt, status, term } = req.body;

  try {
    if (!fullname || !status || !term) {
      // Delete file if exists
      if (req.file) fs.unlinkSync(req.file.path);
      return res.status(400).json({ message: "Missing required fields" });
    }

    if (status === "CURRENT") {
      const existing = await prisma.mayor.findFirst({ where: { status: "CURRENT" } });
      if (existing) {
        // Delete file if exists
        if (req.file) fs.unlinkSync(req.file.path);
        return res.status(409).json({ 
          message: "A current mayor already exists. Set the existing mayor to PAST before adding a new one." 
        });
      }
    }

    const photoPath = req.file ? `/uploads/${req.file.filename}` : null;

    const mayor = await prisma.mayor.create({
      data: {
        fullname,
        photo: photoPath,
        startedAt: startedAt ? new Date(startedAt) : null,
        status,
        term,
      }
    });

    res.status(201).json({
      message: "Mayor created successfully",
      data: mayor
    });

  } catch (error) {
    // Delete file if something went wrong
    if (req.file) fs.unlinkSync(req.file.path);
    console.error("Error in addMayor:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const deleteMayors = async (req, res) => {
  const { id } = req.params;

  if (!id) return res.status(400).json({ message: "ID not found" });

  try {
    const mayor = await prisma.mayor.findUnique({
      where: { id },
    });

    if (!mayor) return res.status(404).json({ message: "Mayor not found" });

    // 🖼️ delete photo from uploads if it exists
    if (mayor.photo) {
      const photoPath = path.join(process.cwd(), "src", mayor.photo);
      try {
        if (fs.existsSync(photoPath)) {
          fs.unlinkSync(photoPath);
          console.log("Photo deleted:", mayor.photo);
        } else {
          console.log("Photo not found:", photoPath);
        }
      } catch (err) {
        console.error("Error deleting photo:", err);
      }
    }

    // 🗑️ delete the database record
    await prisma.mayor.delete({
      where: { id },
    });

    res.status(200).json({ message: "Successfully Deleted" });

  } catch (error) {
    console.error("Error in deleteMayor:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const updateMayors = async (req, res) => {
  const { id } = req.params;

  if (!id) {
    return res.status(400).json({ message: "ID is required" });
  }

  try {
    const existingMayor = await prisma.mayor.findUnique({
      where: { id },
    });

    if (!existingMayor) {
      return res.status(404).json({ message: "Mayor not found" });
    }

    // ✅ remove id from body
    const { id: _, ...safeData } = req.body;

  let updateData = { ...safeData };

  if (updateData.startedAt) {
    updateData.startedAt = new Date(updateData.startedAt); // ✅ convert to Date
  }
  if (req.file) {
    const newPhoto = `/uploads/${req.file.filename}`;
  

    updateData.photo = newPhoto;

    // ✅ delete old photo if it exists
    if (existingMayor?.photo) {
      const oldPath = path.join(
        process.cwd(),
        "src",
        existingMayor.photo
      );

      try {
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
          console.log("Old photo deleted:", existingMayor.photo);
        } else {
          console.log("Old photo not found:", oldPath);
        }
      } catch (err) {
        console.error("Error deleting old photo:", err);
      }
    }
  }

    await prisma.mayor.update({
      where: { id },
      data: updateData,
    });

    res.status(200).json({ message: "Successfully Updated" });

  } catch (error) {
    console.error("Error in updateMayor:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};


export { getMayors, getCurrentMayor, addMayor, getPastMayors, deleteMayors, updateMayors };