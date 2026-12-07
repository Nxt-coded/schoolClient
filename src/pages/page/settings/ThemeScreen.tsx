import { useState } from "react";
import Input from "../../../components/reUse/Input";
import Button from "../../../components/reUse/Button";
import {
  removeOptions,
  updateAccount,
  updateAccountInfo,
  updateSchoolFeeAccountInfo,
  updateSchoolPaymentOptions,
  updateStrictModeToggle,
  updateSchoolAdminCode,
} from "../../api/schoolAPIs";
import { useSchool, useSchoolData } from "../../hook/useSchoolAuth";
import toast from "react-hot-toast";
import ClipLoader from "react-spinners/ClipLoader";
import LittleHeader from "../../../components/static/LittleHeader";
import { MdClose, MdVisibility, MdVisibilityOff } from "react-icons/md";
import { FaSpinner } from "react-icons/fa6";
import { mutate } from "swr";

document.title = "School's Profile settings";
const ThemeScreen = () => {
  const [pathName, setPathName] = useState<string>("accountDetails");

  return (
    <div className="w-full">
      <main className="flex gap-4 items-center mb-2 sm:w-[350%] flex-wrap">
        <div
          className={`cursor-pointer ${
            pathName === "accountDetails"
              ? "bg-black hover:bg-neutral-900"
              : "bg-blue-950 hover:bg-blue-900"
          } transition-all duration-300 text-white px-4 py-3 rounded-md`}
          onClick={() => {
            setPathName("accountDetails");
          }}
        >
          Account Details
        </div>
        <div
          className={`cursor-pointer ${
            pathName === "addPayments"
              ? "bg-black hover:bg-neutral-900"
              : "bg-blue-950 hover:bg-blue-900"
          } transition-all duration-300 text-white px-4 py-3 rounded-md`}
          onClick={() => {
            setPathName("addPayments");
          }}
        >
          Add Payments
        </div>
        <div
          className={`cursor-pointer ${
            pathName === "strictMode"
              ? "bg-black hover:bg-neutral-900"
              : "bg-blue-950 hover:bg-blue-900"
          } transition-all duration-300 text-white px-4 py-3 rounded-md`}
          onClick={() => {
            setPathName("strictMode");
          }}
        >
          Strict Mode
        </div>
        <div
          className={`cursor-pointer ${
            pathName === "adminCode"
              ? "bg-black hover:bg-neutral-900"
              : "bg-blue-950 hover:bg-blue-900"
          } transition-all duration-300 text-white px-4 py-3 rounded-md`}
          onClick={() => {
            setPathName("adminCode");
          }}
        >
          Admin Secret Code
        </div>
      </main>

      {pathName === "accountDetails" ? (
        <div className="sm:w-[350%] mb-2 font-semibold italic text-[12px]">
          {" "}
          Lorem ipsum dolor sit amet consectetur adipisicing elit. Quisquam
          officia dolorem, consectetur, aspernatur obcaecati beatae error
        </div>
      ) : pathName === "addPayments" ? (
        <div className="sm:w-[350%] mb-2 font-semibold italic text-[12px]">
          {" "}
          Lorem ipsum dolor sit, amet consectetur adipisicing elit. Dolor eum
          eveniet atque expedita aut ex nihil maxime dolore perspiciatis
          inventore.{" "}
        </div>
      ) : pathName === "strictMode" ? (
        <div className="sm:w-[350%] mb-2 font-semibold italic text-[12px]">
          {" "}
          Protect examination subject visibility changes with a randomly generated 4-digit admin special code.
        </div>
      ) : (
        <div className="sm:w-[350%] mb-2 font-semibold italic text-[12px]">
          {" "}
          Change your Admin secret code to something memorable for unlocking sensitive school areas.
        </div>
      )}
      <div className="sm:w-[350%] rounded-lg border min-h-[550px] text-blue-950">
        {/* <LittleHeader name={document.title} /> */}

        <div>
          {pathName === "accountDetails" ? (
            <AccountDetail />
          ) : pathName === "addPayments" ? (
            <AddMorePayments />
          ) : pathName === "strictMode" ? (
            <StrictModePanel />
          ) : (
            <AdminSecretCodePanel />
          )}
        </div>
      </div>
    </div>
  );
};

export default ThemeScreen;

const AccountDetail = () => {
  const { data } = useSchoolData();

  const [accountName, setAccountName] = useState<string>(``);
  const [accountNumber, setAccountNumber] = useState<string>("");
  const [bankAccount, setBankAccount] = useState<string>("");

  const bankCode = [
    {
      id: 1,
      bank: "Access Bank Nigeria Plc",
      code: "044",
    },
    {
      id: 2,
      bank: "Diamond Bank Plc",
      code: "063",
    },
    {
      id: 3,
      bank: "Ecobank Nigeria",
      code: "050",
    },
    {
      id: 4,
      bank: "Enterprise Bank Plc",
      code: "084",
    },
    {
      id: 5,
      bank: "Fidelity Bank Plc",
      code: "070",
    },
    {
      id: 6,
      bank: "First Bank of Nigeria Plc",
      code: "011",
    },
    {
      id: 7,
      bank: "First City Monument Bank",
      code: "214",
    },
    {
      id: 8,
      bank: "Guaranty Trust Bank Plc",
      code: "058",
    },
    {
      id: 9,
      bank: "Heritage Banking Company Ltd",
      code: "030",
    },
    {
      id: 10,
      bank: "Jaiz Bank",
      code: "301",
    },
    {
      id: 11,
      bank: "Keystone Bank Ltd",
      code: "082",
    },
    {
      id: 12,
      bank: "Mainstreet Bank Plc",
      code: "014",
    },
    {
      id: 13,
      bank: "Skye Bank Plc",
      code: "011",
    },
    {
      id: 14,
      bank: "Stanbic IBTC Plc",
      code: "039",
    },
    {
      id: 15,
      bank: "Sterling Bank Plc",
      code: "232",
    },
    {
      id: 16,
      bank: "Union Bank Nigeria Plc",
      code: "032",
    },
    {
      id: 17,
      bank: "United Bank for Africa Plc",
      code: "033",
    },
    {
      id: 18,
      bank: "Unity Bank Plc",
      code: "215",
    },
    {
      id: 19,
      bank: "035 Bank Plc",
      code: "011",
    },
    {
      id: 20,
      bank: "Zenith Bank International",
      code: "057",
    },
  ];

  const getChoosen = bankCode.find((el) => {
    return el.bank === bankAccount;
  });

  const [toggle, setToggle] = useState<Boolean>(false);

  return (
    <div>
      <p className="text-[15px] p-4 font-medium ">
        Please note that all online Payment, will be Paid to this Account detail
        provided below.
        <br />
        <br />
        So it is very important that the information provided below are accurate
        and correct. <br />
        {/* <span className="text-[20px]">Thanks</span> */}
      </p>

      <div className="mx-5">
        <hr />
      </div>

      <div className="px-4 pt-5">
        <label className=" font-medium ">
          Please Fill in your School's Account Name
        </label>
        <Input
          placeholder={"Account Name"}
          defaultValue={data?.bankDetails?.accountName}
          value={
            data?.bankDetails?.accountName
              ? data?.bankDetails?.accountName
              : accountName
          }
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            setAccountName(e.target.value);
          }}
          className="mb-4 ml-0 w-[95%]"
        />
      </div>
      <div className="px-4 pt-0">
        <label className=" font-medium ">
          Please Fill in your School's Account Number
        </label>
        <Input
          placeholder={"Account Number"}
          defaultValue={data?.bankDetails?.accountNumber}
          value={
            data?.bankDetails?.accountNumber
              ? data?.bankDetails?.accountNumber
              : accountNumber
          }
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            setAccountNumber(e.target.value);
          }}
          className="mb-8 ml-0 w-[95%]"
        />
      </div>

      <div className="px-4 w-full">
        <select
          className="select select-bordered w-[95%] max-w-xs"
          onChange={(e: any) => {
            setBankAccount(e.target.value);
          }}
        >
          <option disabled selected>
            {data?.bankDetails?.bankName}
          </option>
          {bankCode?.map((el, i) => (
            <option key={i} className="py-3" value={el.bank}>
              {el.bank}
            </option>
          ))}
        </select>

        <Button
          name={toggle ? "Processing" : "Update Account Detail"}
          icon={
            toggle && (
              <ClipLoader
                size={15}
                color="white"
                className="absolute -ml-3 -mt-2"
              />
            )
          }
          className="bg-blue-950 mt-10 ml-0 py-4"
          onClick={async () => {
            setToggle(true);

            const result: any = await updateSchoolFeeAccountInfo({
              accountName,
              accountNumber,
              accountBankCode: getChoosen?.code,
            }).then(() => {
              toast.success("Account details updated successfully");
            });

            updateAccount({
              accountName,
              accountNumber,
              accountBankCode: getChoosen?.code,
            }).then((res) => {
              updateAccountInfo(data?._id, {
                bankDetails: {
                  bankName: getChoosen.bank,
                  accountName,
                  accountNumber,
                  accountPaymentCode: res?.data?.data?.data?.subaccount_code,
                  schoolFeeAccountPaymentCode:
                    result?.data?.data?.data?.subaccount_code,
                },
              }).then((res) => {
                toast.success("Done");
                setToggle(false);
              });
            });

            const x = setTimeout(() => {
              setToggle(false);
              clearTimeout(x);
            }, 5000);
          }}
        />
      </div>
    </div>
  );
};

const AddMorePayments = () => {
  const { data } = useSchoolData();
  const { data: paymentData } = useSchool(data?._id);
  const [paymentName, setPaymentName] = useState<string>(``);
  const [paymentAmount, setPaymentAmount] = useState<string>("");

  const [toggle, setToggle] = useState<Boolean>(false);

  return (
    <div>
      <p className="text-[15px] p-4 font-medium ">
        To manage and monitor payments across this platform
        <br />
        <br />
      </p>

      <div className="mx-5">
        <hr />
      </div>

      <div className="px-4 pt-5">
        <label className=" font-medium ">
          Please Enter what to be paid for
        </label>
        <input
          placeholder={"School Uniform"}
          value={paymentName}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => {
            setPaymentName(e.target.value);
          }}
          className="mb-8 ml-0 w-[95%] h-[45px] border pl-2 rounded-md outline-none"
        />
      </div>
      <div className="px-4 pt-0">
        <label className=" font-medium ">
          Please Enter the Amount to be Paid
        </label>
        <input
          placeholder={"21000"}
          value={paymentAmount}
          onChange={(e: any) => {
            setPaymentAmount(e.target.value);
          }}
          className="mb-8 ml-0 w-[95%] h-[45px] border pl-2 rounded-md outline-none"
        />
      </div>

      <div className="px-4 w-full">
        <Button
          disabled={!!toggle}
          name={toggle ? "Processing" : "Add to Payment Log"}
          icon={
            toggle && (
              <ClipLoader
                size={15}
                color="white"
                className="absolute -ml-3 -mt-2"
              />
            )
          }
          className="bg-blue-950 mt-10 ml-0 py-4"
          onClick={() => {
            setToggle(true);

            updateSchoolPaymentOptions(data?._id, {
              paymentDetails: paymentName,
              paymentAmount,
            })
              .then((res) => {
                if (res.status === 201) {
                  toast.success("payment options updated successfully");
                }
              })
              .finally(() => {
                setToggle(false);
                setPaymentAmount("");
                setPaymentName("");
              });
          }}
        />
      </div>

      <div className="flex flex-wrap gap-2 mx-4 mt-8">
        {paymentData?.data?.paymentOptions?.map((el: any) => (
          <div key={el?._id} className="">
            <div className="bg-orange-500 text-white text-[15px] px-4 py-2 rounded-full flex gap-2 justify-between items-center">
              <p>{el?.paymentDetails}</p>

              <div
                className="cursor-pointer"
                onClick={() => {
                  removeOptions(data?._id, el?.id);
                }}
              >
                <MdClose />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const StrictModePanel = () => {
  const { data } = useSchoolData();
  const [strictModeLoading, setStrictModeLoading] = useState<boolean>(false);

  return (
    <div className="p-6">
      <p className="text-[15px] font-medium mb-4">
        Strict Mode prevents examination subjects from being hidden or made
        visible to students unless the admin&apos;s special 4-digit code is
        entered.
      </p>

      <div className="border-t pt-6">
        <div className="border rounded-lg p-6 bg-white shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-semibold text-blue-950">
                Strict Mode (Exam Visibility Lock)
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                Off by default. Whenever switched on, a new 4-digit admin special
                code is randomly generated and required to change examination
                visibility.
              </p>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              {strictModeLoading && (
                <FaSpinner className="animate-spin text-blue-950" />
              )}
              <button
                type="button"
                role="switch"
                aria-checked={Boolean(data?.strictMode)}
                aria-label="Toggle Strict Mode"
                disabled={strictModeLoading}
                className={`w-14 h-8 flex items-center rounded-full p-1 cursor-pointer transition-colors duration-300 ${
                  data?.strictMode ? "bg-green-500" : "bg-gray-300"
                }`}
                onClick={async () => {
                  if (strictModeLoading || !data?._id) return;
                  const nextState = !data?.strictMode;
                  setStrictModeLoading(true);
                  try {
                    const res: any = await updateStrictModeToggle(
                      data._id,
                      nextState
                    );
                    if (res?.status === 201 || res?.data?.status === 201) {
                      const updatedSchool = res?.data?.data;
                      await Promise.all([
                        mutate(`api/view-school/${data._id}`, updatedSchool, {
                          revalidate: true,
                        }),
                        mutate(
                          `api/view-school/${data._id}/seconded-data`,
                          updatedSchool,
                          { revalidate: true }
                        ),
                        mutate(`api/view-announcement/${data._id}`),
                      ]);
                      toast.success(
                        nextState
                          ? `Strict Mode Enabled (Code: ${
                              updatedSchool?.strictModeCode || "generated"
                            })`
                          : "Strict Mode Disabled"
                      );
                    } else {
                      toast.error("Failed to update Strict Mode");
                    }
                  } catch (err) {
                    toast.error("Failed to update Strict Mode");
                  } finally {
                    setStrictModeLoading(false);
                  }
                }}
              >
                <div
                  className={`bg-white w-6 h-6 rounded-full shadow-md transform transition-transform duration-300 ${
                    data?.strictMode ? "translate-x-6" : ""
                  }`}
                />
              </button>
            </div>
          </div>

          {data?.strictMode && data?.strictModeCode && (
            <div className="mt-5 pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                  Active 4-Digit Special Code
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  A new 4-digit code is randomly generated every time Strict
                  Mode is switched on.
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="px-4 py-1.5 rounded-md bg-blue-50 border border-blue-200 text-blue-950 font-mono text-lg font-bold tracking-[0.25em]">
                  {data.strictModeCode}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(String(data.strictModeCode));
                    toast.success("Special code copied");
                  }}
                  className="px-3 py-1.5 rounded-md border border-gray-300 text-xs font-semibold text-blue-950 hover:bg-gray-50"
                >
                  Copy
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const AdminSecretCodePanel = () => {
  const { data } = useSchoolData();
  const [currentCode, setCurrentCode] = useState<string>("");
  const [newCode, setNewCode] = useState<string>("");
  const [confirmCode, setConfirmCode] = useState<string>("");
  const [showCurrentValue, setShowCurrentValue] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);

  const handleUpdateAdminCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!data?._id || saving) return;

    const trimmedCurrent = currentCode.trim();
    const trimmedNew = newCode.trim();
    const trimmedConfirm = confirmCode.trim();

    if (!trimmedCurrent) {
      toast.error("Please enter your present Admin secret code");
      return;
    }
    if (trimmedNew.length < 4) {
      toast.error("New secret code must be at least 4 characters long");
      return;
    }
    if (trimmedNew !== trimmedConfirm) {
      toast.error("New secret code and confirmation do not match");
      return;
    }
    if (trimmedNew === trimmedCurrent) {
      toast.error("New secret code must be different from the current code");
      return;
    }

    setSaving(true);
    try {
      const res: any = await updateSchoolAdminCode(
        data._id,
        trimmedNew,
        trimmedCurrent
      );
      if (res?.status === 200 || res?.data?.status === 200) {
        const updatedSchool = res?.data?.data;
        await Promise.all([
          mutate(`api/view-school/${data._id}`, updatedSchool, {
            revalidate: true,
          }),
          mutate(
            `api/view-school/${data._id}/seconded-data`,
            updatedSchool,
            { revalidate: true }
          ),
        ]);
        toast.success(
          "Admin secret code updated! Remember to use your new code next time.",
          { duration: 4000 }
        );
        setCurrentCode("");
        setNewCode("");
        setConfirmCode("");
      } else {
        const errMsg =
          res?.response?.data?.message ||
          res?.data?.message ||
          "Failed to update Admin secret code";
        toast.error(errMsg);
      }
    } catch {
      toast.error("An error occurred while updating Admin secret code");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-200">
        <div>
          <h3 className="text-base font-semibold text-blue-950">
            Change Admin Secret Code
          </h3>
          <p className="text-sm text-gray-500 mt-1">
            Customize your Admin secret code to something easy to remember for
            unlocking Main Account Setting and Expenditures.
          </p>
        </div>

        {data?.adminCode && (
          <div className="flex items-center gap-2 bg-blue-50 border border-blue-200 rounded-md px-3 py-1.5">
            <span className="text-xs font-medium text-gray-600">
              Current Code:
            </span>
            <span className="font-mono text-sm font-bold text-blue-950">
              {showCurrentValue ? data.adminCode : "••••••••"}
            </span>
            <button
              type="button"
              onClick={() => setShowCurrentValue((prev) => !prev)}
              className="text-blue-950 hover:text-blue-700 ml-1"
              aria-label={
                showCurrentValue ? "Hide secret code" : "Show secret code"
              }
            >
              {showCurrentValue ? (
                <MdVisibilityOff size={18} />
              ) : (
                <MdVisibility size={18} />
              )}
            </button>
          </div>
        )}
      </div>

      <form onSubmit={handleUpdateAdminCode} className="mt-6 space-y-4 max-w-2xl">
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-1">
            Current Secret Code <span className="text-red-500">*</span>
          </label>
          <Input
            type="text"
            placeholder="Enter current Admin secret code"
            value={currentCode}
            onChange={(e) => setCurrentCode(e.target.value)}
            className="w-full h-11 mt-0 ml-0"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">
              New Memorable Secret Code <span className="text-red-500">*</span>
            </label>
            <Input
              type="text"
              placeholder="e.g. danvic2026 or 4829"
              value={newCode}
              onChange={(e) => setNewCode(e.target.value)}
              className="w-full h-11 mt-0 ml-0"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">
              Confirm New Secret Code <span className="text-red-500">*</span>
            </label>
            <Input
              type="text"
              placeholder="Re-enter new secret code"
              value={confirmCode}
              onChange={(e) => setConfirmCode(e.target.value)}
              className="w-full h-11 mt-0 ml-0"
            />
          </div>
        </div>

        <div className="pt-2">
          <Button
            name={saving ? "Updating..." : "Update Secret Code"}
            icon={saving ? <FaSpinner className="animate-spin" size={16} /> : undefined}
            className="bg-blue-950 text-white px-6 py-2.5 rounded-md hover:bg-blue-900 transition-all font-medium"
            onClick={() => {}}
            type="submit"
          />
        </div>
      </form>
    </div>
  );
};
