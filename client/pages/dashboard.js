import { useStateContext } from "../context";
import { useEffect, useState } from "react";
import SearchBar from "../components/searchBar";
import ResultCardDashboard from "../components/dashboard/ResultCardDashboard";
import ElectionCard from "../components/dashboard/ElectionCard";
import { logger } from "ethers";
import PasswordPopper from "../components/PasswordPopper";
import speech from "../public/speech.svg";

export default function Home() {
  const { getAllElections } = useStateContext();
  const [allElections, setAllElections] = useState({ table: [] });
  const [expandedOn, setExpandedOn] = useState(false);
  const [expandedPre, setExpandedPre] = useState(false);
  const [expandedPast, setExpandedPast] = useState(false);
  const [searchword, setSearchWord] = useState("");
  const [filtereddata, setFilteredData] = useState([]);

  const handleChange = (e) => {
    setSearchWord(e.target.value);
    if (searchword === "") {
      setFilteredData([]);
    }
  };



  useEffect(() => {
    try {
      getAllElections().then((data) => {
        setAllElections({ ...allElections, table: data });
      });
    } catch (error) {
      console.log(error);
    }
  }, []);

  return (
    <div className="h-screen bg-primary bg-[#01040f] w-full justify-center overflow-hidden flex flex-wrap gap-[100px] align-center pt-[50px] pb-[50px]" >
            {/* <SearchBar /> */}
            <div className='z-100 bg-primary bg-[#01040f] w-full justify-center overflow-hidden flex flex-wrap gap-[100px] align-center pt-3 pb-[50px]'>

                {/* {console.log(allElections.table)} */}
                {allElections.table?.map((election, ind) =>
                    <ElectionCard
                        key={ind}
                        id={ind}
                        title={election?.name}
                        candidateCount={election?.candidates?.length}
                        TotalVotes={parseInt(election?.totalVoted, 10)}
                        imageURL={speech}
                        description={["Voting has not started yet.", "Voting is open.", "Voting has ended. Open it to see the results."][election?.currPhase]}
                        phase={election?.currPhase}
                    />
                )}

            </div>
            {/* <div className="absolute z-[0] w-[40%] h-[35%] top-20 pink__gradient" />
            <div className="absolute z-[1] w-[30%] h-[20%] rounded-full white__gradient bottom-60" />
            <div className="absolute z-[0] w-[50%] h-[50%] right-20 bottom-20 blue__gradient" /> */}
        </div >

  );
}
