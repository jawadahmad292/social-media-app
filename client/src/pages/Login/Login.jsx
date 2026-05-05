import styles from "./Login.module.css";
import { Formik, Form, Field } from "formik";
import * as Yup from "yup";
import API from "../../api/axios"; 
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();

  const schema = Yup.object({
    email: Yup.string().email().required(),

    password: Yup.string().required(),
  });

  const handleLogin = async (values) => {
    try {
      await API.post("/login", values);

      toast.success("Login Success");

      setTimeout(() => {
        navigate("/dashboard");
      }, 1000);
    } catch (error) {
      toast.error(error.response?.data?.message || "Invalid Credentials");
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <h1>Login</h1>

        <Formik
          initialValues={{
            email: "",
            password: "",
          }}
          validationSchema={schema}
          onSubmit={handleLogin}
        >
          <Form>
            <Field name="email" placeholder="Email" className={styles.input} />

            <Field
              type="password"
              name="password"
              placeholder="Password"
              className={styles.input}
            />

            <button className={styles.btn}>Login</button>

            <p>
              No account?
              <span onClick={() => navigate("/")} className={styles.link}>
                Signup
              </span>
            </p>
          </Form>
        </Formik>
      </div>
    </div>
  );
}
