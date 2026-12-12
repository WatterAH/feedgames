import React from "react";
import Theme from "./Theme/Theme";
import ProfileDetails from "./ProfileDetails";
import { User } from "@/interfaces/User";
import { getCover, getThemeClasses } from "@/constants/themes";

interface Props {
  data: User;
}

const ProfileHeader: React.FC<Props> = ({ data }) => {
  const { theme } = data;
  const classes = getThemeClasses(theme);
  const cover = getCover(theme);

  return (
    <div className="relative min-h-84 md:min-h-72 w-full border-b border-(--border) md:-mt-1.5">
      {cover && (
        <div className="absolute inset-0">
          <Theme key={theme} {...cover} />
        </div>
      )}
      <ProfileDetails classes={classes} data={data} />
    </div>
  );
};

export default ProfileHeader;
