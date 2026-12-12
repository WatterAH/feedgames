import React from "react";
import { User } from "@/interfaces/User";
import ProfilePicture from "./ProfilePicture";
import Names from "./Names";
import Follow from "./Follow";
import Details from "./Details";
import Options from "./Options";
import { Share } from "lucide-react";
import { share } from "@/lib/utils";

interface Props {
  classes: any;
  data: User;
}

const ProfileDetails: React.FC<Props> = ({ classes, data }) => {
  const { pfp, bio, id, username, isBlocked } = data;

  return (
    <div className="relative z-20 flex flex-col gap-y-4 w-full p-4 pt-16 md:pt-4">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-x-3">
          <ProfilePicture userId={id} src={pfp} w={96} h={96} viewer />
          <Names data={data} {...classes} />
        </div>
        <div>
          <Options userId={id} username={username} isBlocked={isBlocked} />
        </div>
      </div>
      <p className={`${classes.detailsClass} text-sm font-inter`}>{bio}</p>
      <div className="flex gap-x-2">
        <Follow data={data} />
        <button
          onClick={() => share("u", id)}
          className="flex items-center justify-center gap-x-2 w-full h-9 rounded-xl text-sm font-semibold bg-(--foreground) border border-(--border) text-(--text) active:scale-90 transition-all duration-300"
        >
          <Share size={16} />
          Compartir
        </button>
      </div>
      <Details data={data} {...classes} />
    </div>
  );
};

export default ProfileDetails;
