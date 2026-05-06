import { Route, Routes } from "react-router";
import PublicOnlyRoute from "@/layout/PublicOnlyRoute";
import ProtectedRoutes from "@/layout/ProtectedRoutes";

import AppLayout from "@/layout/AppLayout";
import Complaints from "@/pages/complaints/ViewComplaints";
import AddComplaint from "@/pages/complaints/AddComplaint";
import Events from "@/pages/events/ViewEvents";
import AddEvent from "@/pages/events/AddEvent";
import Works from "@/pages/works/ViewWorks";
import AddWork from "@/pages/works/AddWork";
import BulkUploadBooths from "@/pages/booths/BulkUploadBooths";
import Admins from "@/pages/admins/ViewAdmins";
import AddAdmin from "@/pages/admins/AddAdmin";
import LocationUpdate from "@/pages/booths/LocationUpdate";
import Report from "@/pages/reports/ViewReports";

import Login from "@/pages/login/Login";
import TokenExpired from "@/pages/misc/TokenExpired";
import NoRouteFound from "@/pages/misc/NoRouteFound";
import ComplaintActions from "@/pages/complaints/ComplaintActions";

const AppRoutes = () => {
    return (
        <Routes>
            <Route element={<ProtectedRoutes />}>
                <Route path="/" element={<AppLayout />}>
                    <Route index element={<Report />} />

                    <Route path="works" element={<Works />} />
                    <Route path="works/add" element={<AddWork />} />

                    <Route path="events" element={<Events />} />
                    <Route path="events/add" element={<AddEvent />} />
                    {/* <Route path="events/:id" element={<EventActions />} /> */}

                    <Route path="complaints" element={<Complaints />} />
                    <Route path="complaints/add" element={<AddComplaint />} />
                    <Route path="complaints/:id" element={<ComplaintActions />} />

                    <Route path="booths/bulk-upload" element={<BulkUploadBooths />} />
                    <Route path="booths/location-update" element={<LocationUpdate />} />

                    <Route path="admins" element={<Admins />} />
                    <Route path="admins/add" element={<AddAdmin />} />

                    {/* <Route path="events/edit/:eventId" element={<EditEvent />} /> */}
                </Route>
            </Route>

            <Route element={<PublicOnlyRoute />}>
                <Route path="/login" element={<Login />} />
                <Route path="/token-expired" element={<TokenExpired />} />
            </Route>

            <Route path="*" element={<NoRouteFound />} />
        </Routes>
    );
};

export default AppRoutes;
