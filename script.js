
let currentSong = new Audio();
let songs;
let currFolder;
function secondsToMinutesSeconds(seconds) {
    if (isNaN(seconds) || seconds < 0) {
        return "00:00";
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);

    const formattedMinutes = String(minutes).padStart(2, '0');
    const formattedSeconds = String(remainingSeconds).padStart(2, '0');

    return `${formattedMinutes}:${formattedSeconds}`;
}
async function getSongs(folder) {

    currFolder = folder;
    let a = await fetch(`http://127.0.0.1:3000/${folder}/`);
    let response = await a.text();
    // console.log(response);
    let div = document.createElement("div");
    div.innerHTML = response;

    let as = div.getElementsByTagName("a")
    // console.log(as);
    songs = [];
    for (let i = 0; i < as.length; i++) {
        const element = as[i];
        if (element.href.endsWith(".mp3")) {
            songs.push(element.href.split(`/${folder}/`)[1])
        }
    }
    // show all songs in playlist
    let songUl = document.querySelector(".songList").getElementsByTagName("ul")[0]
    songUl.innerHTML = ""
    for (const song of songs) {
        songUl.innerHTML = songUl.innerHTML + `<li> 
                            <img class="invert"  src="img/music.svg" alt="">
                            <div class="songInfo">
                                <div>   ${song.replaceAll("%20", " ")} </div>
                                <div>xyz</div>
                            </div>
                            <div class="playnow">
                                <span>play</span>
                                <img class="invert" src="img/play.svg" alt="">
                            </div>
                      </li>`

    }

    // attach a evetnlistner to eachsong
    Array.from(document.querySelector(".songList").getElementsByTagName("li")).forEach(e => {
        e.addEventListener('click', element => {
            // console.log(e.querySelector(".songInfo").firstElementChild.innerHTML);
            playMusic(e.querySelector(".songInfo").firstElementChild.innerHTML.trim())

        })

    });
}
const playMusic = (track, pause = false) => {
    // let audio = new Audio("/songs/" + track)
    currentSong.src = `/${currFolder}/` + track
    if (!pause) {

        currentSong.play();
        play.src = "img/pause.svg"
    }
    document.querySelector(".sInfo").innerHTML = decodeURI(track)
    document.querySelector(".songTime").innerHTML = "00:00/00:00"

}

async function displayAlbum() {
    let a = await fetch('http://127.0.0.1:3000/songs/');
    let response = await a.text();
    // console.log(response);
    let div = document.createElement("div");
    div.innerHTML = response;
    // console.log(div)
    let anchors = div.getElementsByTagName('a')
    let cardContainer = document.querySelector(".cardContainer")
    let array = Array.from(anchors)
    for (let i = 0; i < array.length; i++) {
        const e = array[i];
        if(e.href.includes('/songs/'))
        {
            let folder = e.href.split('/').slice(-2)[0];
            // get the metadata for each album
            let a = await fetch(`http://127.0.0.1:3000/songs/${folder}/info.json`);
            let response = await a.json();
            
            cardContainer.innerHTML = cardContainer.innerHTML +` <div data-folder="${folder}" class="card m-1">
            <div class="play">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20" height="20 "
                    fill="none">
                    <path
                        d="M18.8906 12.846C18.5371 14.189 16.8667 15.138 13.5257 17.0361C10.296 18.8709 8.6812 19.7884 7.37983 19.4196C6.8418 19.2671 6.35159 18.9776 5.95624 18.5787C5 17.6139 5 15.7426 5 12C5 8.2574 5 6.3861 5.95624 5.42132C6.35159 5.02245 6.8418 4.73288 7.37983 4.58042C8.6812 4.21165 10.296 5.12907 13.5257 6.96393C16.8667 8.86197 18.5371 9.811 18.8906 11.154C19.0365 11.7084 19.0365 12.2916 18.8906 12.846Z"
                        stroke="black" stroke-width="1.5" fill=black join="round" />
                </svg>
            </div>

            <img src="songs/${folder}/cover.jpg" alt="">
            <h2>${response.title}</h2>
            <p>${response.description}</p>
        </div>`

        }
            
    } 
    
    // load playlist whenever the card is clicked
    Array.from(document.getElementsByClassName("card")).forEach(e => {

        e.addEventListener('click', async item => {
            // console.log(item.target, item.currentTarget.dataset);
            songs = await getSongs(`songs/${item.currentTarget.dataset.folder}`);
        })
    })
}

async function main() {
    // list all songs
    await getSongs("songs/cs");
    playMusic(songs[0], true)
    // console.log(songs);



        //display songs album
        displayAlbum();
        

    //add a event listener to play , next , previous
    play.addEventListener('click', () => {
        if (currentSong.paused) {
            currentSong.play()
            play.src = "img/pause.svg"
        } else {
            currentSong.pause()
            play.src = "img/play.svg"

        }
    })

    //add a eventlistener to timeupdate
    currentSong.addEventListener('timeupdate', () => {
        document.querySelector(".songTime").innerHTML = `${secondsToMinutesSeconds(currentSong.currentTime)}/${secondsToMinutesSeconds(currentSong.duration)}`
        document.querySelector(".circle").style.left = (currentSong.currentTime / currentSong.duration) * 100 + "%"

    })

    // add event listener to seekbar
    document.querySelector('.seekbar').addEventListener('click', e => {
        let percent = (e.offsetX / e.target.getBoundingClientRect().width) * 100;
        document.querySelector(".circle").style.left = percent + "%";
        currentSong.currentTime = ((currentSong.duration) * percent / 100);
    })

    document.querySelector(".hamburger").addEventListener('click', () => {
        document.querySelector(".left").style.left = "0"
    })
    document.querySelector(".cross").addEventListener('click', () => {
        document.querySelector(".left").style.left = "-120%"
    })

    //add a event listener to previous
    previous.addEventListener("click", () => {
        let index = songs.indexOf(currentSong.src.split('/').slice(-1)[0])
        if ((index - 1) > 0) {
            playMusic(songs[index - 1])
        }
    })

    //add a event listener to next
    next.addEventListener("click", () => {

        let index = songs.indexOf(currentSong.src.split('/').slice(-1)[0])
        if ((index + 1) < songs.length) {
            playMusic(songs[index + 1])
        }
    })
    // add event listener to volume
    document.querySelector('.range').getElementsByTagName("input")[0].addEventListener('change', (e) => {
        // console.log(e,e.target, e.target.value);
        currentSong.volume = parseInt(e.target.value) / 100;
    })

       // add a event listner to mute songs
       document.querySelector(".volume>img").addEventListener("click",e =>{
        console.log(e.target);
        console.log('src',e.target.src);
        if(e.target.src.includes("img/volume.svg")){
            e.target.src =  e.target.src.replace("img/volume.svg","img/mute.svg")
            e.target.classList.remove("invert")
            currentSong.volume = 0;
            document.querySelector('.range').getElementsByTagName("input")[0].value  = 0;
            
        }else{
            e.target.src =  e.target.src.replace("img/mute.svg","img/volume.svg")
            currentSong.volume = .10;
            e.target.classList.add("invert")
            document.querySelector('.range').getElementsByTagName("input")[0].value  = 10;
        }
       })

       
}
main();