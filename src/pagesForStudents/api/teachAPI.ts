import axios from "axios";

// Working Locally
// const URL: string = import.meta.env.VITE_MAIN_URL;

// Working Online
// export const URL: string = "https://schoolserver-wrpc.onrender.com/api";
// const URL: string = import.meta.env.VITE_MAIN_URL;
// export const URL: string = "https://schoolserver-wrpc.onrender.com/api";

export const URL: string = "https://schoolserver-wrpc.onrender.com/api";
// const URL: string = "https://start-school-be.vercel.app/api";

// const URLII: string = "https://server.justnext.com.ng/api";

export const getSubjects = async () => {
  try {
    return await axios.get(`${URL}/teach-subject/`).then((res) => {
      return res?.data;
    });
  } catch (error) {
    console.error();

    return error;
  }
};

export const getSubjectsTopic = async (id: string) => {
  try {
    return await axios
      .get(`${URL}/get-teach-subject-topic/${id}`)
      .then((res) => {
        return res?.data;
      });
  } catch (error) {
    console.error();

    return error;
  }
};

export const getOneSubjectsTopic = async (id: string) => {
  try {
    return await axios
      .get(`${URL}/get-one-teach-subject-topic/${id}`)
      .then((res) => {
        return res?.data;
      });
  } catch (error) {
    console.error();

    return error;
  }
};

export const getOneSubjectsTopicQuiz = async (id: string) => {
  try {
    return await axios
      .get(`${URL}/get-teach-subject-topic-quiz/${id}`)
      .then((res) => {
        return res?.data;
      });
  } catch (error) {
    console.error();

    return error;
  }
};
