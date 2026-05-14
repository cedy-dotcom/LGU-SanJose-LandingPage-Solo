import { z } from "zod";

export const barangaySchema = z.object({
    name: z.string().min(1, "Barangay name is required"),
    photo: z.url("Photo must be a valid URL").optional(),
    address: z.string().min(1, "Address is required"),
    sector: z.enum(["CENTRAL", "GULF", "NORTH", "RANGAS"], {
        error: "Sector must be one of: CENTRAL, GULF, NORTH, RANGAS"
    }),
    latitude: z.coerce.number({ message: "Latitude must be a valid number" }).optional(),
    longitude: z.coerce.number({ message: "Longitude must be a valid number" }).optional(),
    googleMapsLink: z.string().trim().min(1, "Please put an appropriate Google Maps link or coordinates"),
    description: z.string().min(1, "Description is required").optional(),
    population: z.coerce.number({ message: "Population must be a valid number" }).optional(),
    households: z.coerce.number({ message: "Households must be a valid number" }).optional(),
    landArea: z.coerce.number({ message: "Land area must be a valid number" }).optional(),
    density: z.coerce.number({ message: "Density must be a valid number" }).optional(),
    email: z.email("Email must be a valid email address").optional(),
    facebookPage: z.url("Facebook page must be a valid URL").optional(),
});