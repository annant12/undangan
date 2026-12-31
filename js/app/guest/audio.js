import { progress } from './progress.js';

export const audio = (() => {

    const statePlay = '<i class="fa-solid fa-circle-pause spin-button"></i>';
    const statePause = '<i class="fa-solid fa-circle-play"></i>';

    /**
     * @param {boolean} [playOnOpen=true]
     * @returns {void}
     */
    const load = (playOnOpen = true) => {

        const url = document.body.getAttribute('data-audio');
        if (!url) {
            progress.complete('audio', true);
            return;
        }

        // stream the song, so a slow or missing file never holds up the page.
        const audioEl = new Audio();
        audioEl.loop = true;
        audioEl.preload = 'auto';
        audioEl.src = url;
        progress.complete('audio');

        let isPlay = false;
        const music = document.getElementById('button-music');

        /**
         * @returns {Promise<void>}
         */
        const play = async () => {
            if (!music) {
                return;
            }

            music.disabled = true;
            try {
                await audioEl.play();
                isPlay = true;
                music.disabled = false;
                music.innerHTML = statePlay;
            } catch {
                // blocked or unavailable, leave the button ready for another tap.
                isPlay = false;
                music.disabled = false;
                music.innerHTML = statePause;
            }
        };

        /**
         * @returns {void}
         */
        const pause = () => {
            isPlay = false;
            audioEl.pause();
            music.innerHTML = statePause;
        };

        document.addEventListener('undangan.open', () => {
            music.classList.remove('d-none');

            if (playOnOpen) {
                play();
            }
        });

        // stay quiet while the guest is in another app or tab.
        let resume = false;
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                resume = isPlay;
                if (isPlay) {
                    pause();
                }
            } else if (resume) {
                resume = false;
                play();
            }
        });

        music.addEventListener('offline', pause);
        music.addEventListener('click', () => isPlay ? pause() : play());
    };

    /**
     * @returns {object}
     */
    const init = () => {
        progress.add();

        return {
            load,
        };
    };

    return {
        init,
    };
})();