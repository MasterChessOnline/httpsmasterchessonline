import { Navigate } from "@/lib/router-compat";

// Standalone Opening Trainer is consolidated into Master Courses.
const OpeningTrainer = () => <Navigate to="/learn" replace />;

export default OpeningTrainer;
