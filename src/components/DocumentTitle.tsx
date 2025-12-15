import React, { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { getPageTitle } from "../config/routes";

// Component to update document title based on route
const DocumentTitle: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    const pageTitle = getPageTitle(location.pathname);
    document.title = `${pageTitle} | PMQL Admin`;
  }, [location.pathname]);

  return null;
};

export default DocumentTitle;
