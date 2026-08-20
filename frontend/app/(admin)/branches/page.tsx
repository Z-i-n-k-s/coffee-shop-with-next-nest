'use client';

import {
  FormEvent,
  useEffect,
  useState
} from 'react';

import {
  createBranch,
} from "../../services/admin/branch/create-branch.api";

import {
  listBranches,
  type Branch,
} from "../../services/admin/branch/list-branches.api";

import {
  updateBranch,
} from "../../services/admin/branch/update-branch.api";

import {
  archiveBranch,
} from "../../services/admin/branch/archive-branch.api";

import {
  BranchType,
  CreateBranchPayload,
  UpdateBranchPayload
} from '../../types/branch';

import styles from './branches.module.css';

/*
 * ==========================================
 * FORM STATE
 * ==========================================
 */

interface BranchFormState {
  name: string;

  type: BranchType;

  address: string;

  timezone: string;

  openTime: string;

  closeTime: string;

  maxChefs: string;

  kitchenBusyThreshold:
    string;

  managerId: string;
}

/*
 * Default values for creating
 * a new branch.
 */

const emptyForm:
  BranchFormState = {
    name: '',

    type: 'regular',

    address: '',

    timezone:
      'Asia/Dhaka',

    openTime:
      '08:00',

    closeTime:
      '22:00',

    maxChefs:
      '5',

    kitchenBusyThreshold:
      '10',

    managerId: '',
  };

export default function BranchesPage() {
  /*
   * ==========================================
   * PAGE STATE
   * ==========================================
   */

  const [
    branches,
    setBranches,
  ] =
    useState<Branch[]>(
      [],
    );

  const [
    loading,
    setLoading,
  ] =
    useState(true);

  const [
    submitting,
    setSubmitting,
  ] =
    useState(false);

  const [
    error,
    setError,
  ] =
    useState('');

  const [
    success,
    setSuccess,
  ] =
    useState('');

  /*
   * ==========================================
   * MODAL STATE
   * ==========================================
   */

  const [
    modalOpen,
    setModalOpen,
  ] =
    useState(false);

  const [
    editingBranch,
    setEditingBranch,
  ] =
    useState<Branch | null>(
      null,
    );

  const [
    form,
    setForm,
  ] =
    useState<BranchFormState>(
      emptyForm,
    );

  /*
   * ==========================================
   * LOAD BRANCHES
   * ==========================================
   */

  async function loadBranches() {
    try {
      setLoading(true);

      setError('');

      const result =
        await listBranches();

      setBranches(
        result.branches,
      );
    } catch (
      err: unknown
    ) {
      setError(
        getErrorMessage(
          err,
        ),
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(
    () => {
      let ignore = false;

      async function fetchBranches() {
        try {
          setLoading(true);

          setError('');

          const result =
            await listBranches();

          if (!ignore) {
            setBranches(
              result.branches,
            );
          }
        } catch (
          err: unknown
        ) {
          if (!ignore) {
            setError(
              getErrorMessage(
                err,
              ),
            );
          }
        } finally {
          if (!ignore) {
            setLoading(false);
          }
        }
      }

      void fetchBranches();

      return () => {
        ignore = true;
      };
    },
    [],
  );

  /*
   * ==========================================
   * OPEN CREATE MODAL
   * ==========================================
   */

  function openCreateModal() {
    setEditingBranch(
      null,
    );

    setForm({
      ...emptyForm,
    });

    setError('');

    setSuccess('');

    setModalOpen(
      true,
    );
  }

  /*
   * ==========================================
   * OPEN EDIT MODAL
   * ==========================================
   */

  function openEditModal(
    branch: Branch,
  ) {
    setEditingBranch(
      branch,
    );

    setForm({
      name:
        branch.name,

      type:
        branch.type,

      address:
        branch.address,

      timezone:
        branch.timezone,

      openTime:
        branch.openTime,

      closeTime:
        branch.closeTime,

      maxChefs:
        String(
          branch.maxChefs,
        ),

      kitchenBusyThreshold:
        String(
          branch
            .kitchenBusyThreshold,
        ),

      managerId:
        branch.manager?.id ??
        branch.managerId ??
        '',
    });

    setError('');

    setSuccess('');

    setModalOpen(
      true,
    );
  }

  /*
   * ==========================================
   * CLOSE MODAL
   * ==========================================
   */

  function closeModal() {
    if (submitting) {
      return;
    }

    setModalOpen(
      false,
    );

    setEditingBranch(
      null,
    );

    setForm({
      ...emptyForm,
    });
  }

  /*
   * ==========================================
   * FORM FIELD UPDATE
   * ==========================================
   */

  function updateField(
    field:
      keyof BranchFormState,

    value: string,
  ) {
    setForm(
      (previous) => ({
        ...previous,

        [field]:
          value,
      }),
    );
  }

  /*
   * ==========================================
   * SUBMIT CREATE / UPDATE
   * ==========================================
   */

  async function handleSubmit(
    event:
      FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    try {
      setSubmitting(
        true,
      );

      setError('');

      setSuccess('');

      /*
       * Validate numeric fields
       * on frontend before sending.
       */

      const maxChefs =
        Number(
          form.maxChefs,
        );

      const kitchenBusyThreshold =
        Number(
          form
            .kitchenBusyThreshold,
        );

      if (
        Number.isNaN(
          maxChefs,
        ) ||
        maxChefs < 0
      ) {
        throw new Error(
          'Max chefs must be 0 or greater.',
        );
      }

      if (
        Number.isNaN(
          kitchenBusyThreshold,
        ) ||
        kitchenBusyThreshold <
          0
      ) {
        throw new Error(
          'Kitchen busy threshold must be 0 or greater.',
        );
      }

      /*
       * ========================================
       * UPDATE
       * ========================================
       */

      if (
        editingBranch
      ) {
        const payload:
          UpdateBranchPayload =
          {
            name:
              form.name.trim(),

            type:
              form.type,

            address:
              form.address.trim(),

            timezone:
              form.timezone.trim(),

            openTime:
              form.openTime,

            closeTime:
              form.closeTime,

            maxChefs,

            kitchenBusyThreshold,
          };

        /*
         * Main branch cannot have
         * a manager in your backend.
         */

        if (
          form.type ===
          'main'
        ) {
          payload.managerId =
            null;
        } else {
          payload.managerId =
            form.managerId.trim()
              ? form.managerId.trim()
              : null;
        }

        await updateBranch(
          editingBranch.id,
          payload,
        );

        setSuccess(
          'Branch updated successfully.',
        );
      } else {
        /*
         * ======================================
         * CREATE
         * ======================================
         */

        const payload:
          CreateBranchPayload =
          {
            name:
              form.name.trim(),

            type:
              form.type,

            address:
              form.address.trim(),

            timezone:
              form.timezone.trim(),

            openTime:
              form.openTime,

            closeTime:
              form.closeTime,

            maxChefs,

            kitchenBusyThreshold,
          };

        /*
         * managerId is optional.
         *
         * Do not send it when:
         *
         * - no manager is selected
         * - branch type is main
         */

        if (
          form.type !==
            'main' &&
          form.managerId.trim()
        ) {
          payload.managerId =
            form.managerId.trim();
        }

        await createBranch(
          payload,
        );

        setSuccess(
          'Branch created successfully.',
        );
      }

      setModalOpen(
        false,
      );

      setEditingBranch(
        null,
      );

      setForm({
        ...emptyForm,
      });

      await loadBranches();
    } catch (
      err: unknown
    ) {
      setError(
        getErrorMessage(
          err,
        ),
      );
    } finally {
      setSubmitting(
        false,
      );
    }
  }

  /*
   * ==========================================
   * ARCHIVE
   * ==========================================
   */

  async function handleArchive(
    branch: Branch,
  ) {
    /*
     * Backend currently allows archive
     * only for regular branches.
     */

    if (
      branch.type !==
      'regular'
    ) {
      return;
    }

    const confirmed =
      window.confirm(
        `Archive "${branch.name}"?\n\nThe branch will remain in the database but its status will become archived.`,
      );

    if (!confirmed) {
      return;
    }

    try {
      setError('');

      setSuccess('');

      await archiveBranch(
        branch.id,
      );

      setSuccess(
        `${branch.name} archived successfully.`,
      );

      await loadBranches();
    } catch (
      err: unknown
    ) {
      setError(
        getErrorMessage(
          err,
        ),
      );
    }
  }

  return (
    <main
      className={
        styles.page
      }
    >
      {/* PAGE HEADER */}

      <div
        className={
          styles.header
        }
      >
        <div>
          <h1
            className={
              styles.title
            }
          >
            Branches
          </h1>

          <p
            className={
              styles.subtitle
            }
          >
            Testing UI for
            Create, List,
            Update and Archive
            Branch APIs.
          </p>
        </div>

        <button
          type="button"
          className={
            styles.primaryButton
          }
          onClick={
            openCreateModal
          }
        >
          + New Branch
        </button>
      </div>

      {/* API ERROR */}

      {error && (
        <div
          className={
            styles.errorMessage
          }
        >
          {error}
        </div>
      )}

      {/* SUCCESS */}

      {success && (
        <div
          className={
            styles.successMessage
          }
        >
          {success}
        </div>
      )}

      {/* SUMMARY */}

      <div
        className={
          styles.summary
        }
      >
        <div
          className={
            styles.summaryCard
          }
        >
          <span>
            Total Branches
          </span>

          <strong>
            {
              branches.length
            }
          </strong>
        </div>

        <div
          className={
            styles.summaryCard
          }
        >
          <span>
            Active
          </span>

          <strong>
            {
              branches.filter(
                (branch) =>
                  branch.status ===
                  'active',
              ).length
            }
          </strong>
        </div>

        <div
          className={
            styles.summaryCard
          }
        >
          <span>
            Archived
          </span>

          <strong>
            {
              branches.filter(
                (branch) =>
                  branch.status ===
                  'archived',
              ).length
            }
          </strong>
        </div>
      </div>

      {/* TABLE */}

      <div
        className={
          styles.tableCard
        }
      >
        {loading ? (
          <div
            className={
              styles.emptyState
            }
          >
            Loading
            branches...
          </div>
        ) : branches.length ===
          0 ? (
          <div
            className={
              styles.emptyState
            }
          >
            No branches
            found.
          </div>
        ) : (
          <div
            className={
              styles.tableWrapper
            }
          >
            <table
              className={
                styles.table
              }
            >
              <thead>
                <tr>
                  <th>
                    Name
                  </th>

                  <th>
                    Type
                  </th>

                  <th>
                    Status
                  </th>

                  <th>
                    Manager
                  </th>

                  <th>
                    Hours
                  </th>

                  <th>
                    Max Chefs
                  </th>

                  <th>
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {branches.map(
                  (
                    branch,
                  ) => (
                    <tr
                      key={
                        branch.id
                      }
                      className={
                        branch.status ===
                        'archived'
                          ? styles.archivedRow
                          : ''
                      }
                    >
                      <td>
                        <div
                          className={
                            styles.branchName
                          }
                        >
                          {
                            branch.name
                          }
                        </div>

                        <div
                          className={
                            styles.address
                          }
                        >
                          {
                            branch.address
                          }
                        </div>
                      </td>

                      <td>
                        <span
                          className={
                            styles.typeBadge
                          }
                        >
                          {
                            branch.type
                          }
                        </span>
                      </td>

                      <td>
                        <span
                          className={
                            branch.status ===
                            'active'
                              ? styles.activeBadge
                              : styles.archivedBadge
                          }
                        >
                          {
                            branch.status
                          }
                        </span>
                      </td>

                      <td>
                        {branch
                          .manager
                          ?.name ??
                          '—'}
                      </td>

                      <td>
                        {
                          branch.openTime
                        }
                        {' - '}
                        {
                          branch.closeTime
                        }
                      </td>

                      <td>
                        {
                          branch.maxChefs
                        }
                      </td>

                      <td>
                        <div
                          className={
                            styles.actions
                          }
                        >
                          {branch.status ===
                            'active' && (
                            <button
                              type="button"
                              className={
                                styles.editButton
                              }
                              onClick={() =>
                                openEditModal(
                                  branch,
                                )
                              }
                            >
                              Edit
                            </button>
                          )}

                          {branch.type ===
                            'regular' &&
                            branch.status ===
                              'active' && (
                              <button
                                type="button"
                                className={
                                  styles.archiveButton
                                }
                                onClick={() =>
                                  void handleArchive(
                                    branch,
                                  )
                                }
                              >
                                Archive
                              </button>
                            )}
                        </div>
                      </td>
                    </tr>
                  ),
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* CREATE / EDIT MODAL */}

      {modalOpen && (
        <div
          className={
            styles.modalOverlay
          }
          onMouseDown={
            closeModal
          }
        >
          <div
            className={
              styles.modal
            }
            onMouseDown={(
              event,
            ) =>
              event.stopPropagation()
            }
          >
            <div
              className={
                styles.modalHeader
              }
            >
              <div>
                <h2>
                  {editingBranch
                    ? 'Edit Branch'
                    : 'Create Branch'}
                </h2>

                <p>
                  {editingBranch
                    ? `Updating ${editingBranch.name}`
                    : 'Create a new branch for API testing.'}
                </p>
              </div>

              <button
                type="button"
                className={
                  styles.closeButton
                }
                onClick={
                  closeModal
                }
              >
                ×
              </button>
            </div>

            <form
              onSubmit={
                handleSubmit
              }
              className={
                styles.form
              }
            >
              {/* NAME */}

              <div
                className={
                  styles.formGroup
                }
              >
                <label
                  htmlFor="name"
                >
                  Branch Name
                </label>

                <input
                  id="name"
                  required
                  maxLength={
                    100
                  }
                  value={
                    form.name
                  }
                  onChange={(
                    event,
                  ) =>
                    updateField(
                      'name',
                      event
                        .target
                        .value,
                    )
                  }
                  placeholder="Dhanmondi Branch"
                />
              </div>

              {/* TYPE */}

              <div
                className={
                  styles.formGroup
                }
              >
                <label
                  htmlFor="type"
                >
                  Branch Type
                </label>

                <select
                  id="type"
                  value={
                    form.type
                  }
                  onChange={(
                    event,
                  ) =>
                    updateField(
                      'type',
                      event
                        .target
                        .value as BranchType,
                    )
                  }
                >
                  <option
                    value="regular"
                  >
                    Regular
                  </option>

                  <option
                    value="main"
                  >
                    Main
                  </option>

                  <option
                    value="bakery"
                  >
                    Bakery
                  </option>
                </select>
              </div>

              {/* ADDRESS */}

              <div
                className={`${styles.formGroup} ${styles.fullWidth}`}
              >
                <label
                  htmlFor="address"
                >
                  Address
                </label>

                <input
                  id="address"
                  required
                  value={
                    form.address
                  }
                  onChange={(
                    event,
                  ) =>
                    updateField(
                      'address',
                      event
                        .target
                        .value,
                    )
                  }
                  placeholder="Road 27, Dhanmondi, Dhaka"
                />
              </div>

              {/* TIMEZONE */}

              <div
                className={
                  styles.formGroup
                }
              >
                <label
                  htmlFor="timezone"
                >
                  Timezone
                </label>

                <input
                  id="timezone"
                  required
                  value={
                    form.timezone
                  }
                  onChange={(
                    event,
                  ) =>
                    updateField(
                      'timezone',
                      event
                        .target
                        .value,
                    )
                  }
                />
              </div>

              {/* MANAGER ID */}

              <div
                className={
                  styles.formGroup
                }
              >
                <label
                  htmlFor="managerId"
                >
                  Manager
                  ObjectId
                </label>

                <input
                  id="managerId"
                  value={
                    form.managerId
                  }
                  disabled={
                    form.type ===
                    'main'
                  }
                  onChange={(
                    event,
                  ) =>
                    updateField(
                      'managerId',
                      event
                        .target
                        .value,
                    )
                  }
                  placeholder={
                    form.type ===
                    'main'
                      ? 'Main branch has no manager'
                      : 'MongoDB User ObjectId'
                  }
                />

                <small>
                  For testing,
                  paste an
                  existing user
                  ObjectId.
                </small>
              </div>

              {/* OPEN TIME */}

              <div
                className={
                  styles.formGroup
                }
              >
                <label
                  htmlFor="openTime"
                >
                  Open Time
                </label>

                <input
                  id="openTime"
                  type="time"
                  required
                  value={
                    form.openTime
                  }
                  onChange={(
                    event,
                  ) =>
                    updateField(
                      'openTime',
                      event
                        .target
                        .value,
                    )
                  }
                />
              </div>

              {/* CLOSE TIME */}

              <div
                className={
                  styles.formGroup
                }
              >
                <label
                  htmlFor="closeTime"
                >
                  Close Time
                </label>

                <input
                  id="closeTime"
                  type="time"
                  required
                  value={
                    form.closeTime
                  }
                  onChange={(
                    event,
                  ) =>
                    updateField(
                      'closeTime',
                      event
                        .target
                        .value,
                    )
                  }
                />
              </div>

              {/* MAX CHEFS */}

              <div
                className={
                  styles.formGroup
                }
              >
                <label
                  htmlFor="maxChefs"
                >
                  Max Chefs
                </label>

                <input
                  id="maxChefs"
                  type="number"
                  min="0"
                  required
                  value={
                    form.maxChefs
                  }
                  onChange={(
                    event,
                  ) =>
                    updateField(
                      'maxChefs',
                      event
                        .target
                        .value,
                    )
                  }
                />
              </div>

              {/* BUSY THRESHOLD */}

              <div
                className={
                  styles.formGroup
                }
              >
                <label
                  htmlFor="threshold"
                >
                  Kitchen Busy
                  Threshold
                </label>

                <input
                  id="threshold"
                  type="number"
                  min="0"
                  required
                  value={
                    form
                      .kitchenBusyThreshold
                  }
                  onChange={(
                    event,
                  ) =>
                    updateField(
                      'kitchenBusyThreshold',
                      event
                        .target
                        .value,
                    )
                  }
                />
              </div>

              {/* FOOTER */}

              <div
                className={
                  styles.modalFooter
                }
              >
                <button
                  type="button"
                  className={
                    styles.cancelButton
                  }
                  onClick={
                    closeModal
                  }
                  disabled={
                    submitting
                  }
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className={
                    styles.primaryButton
                  }
                  disabled={
                    submitting
                  }
                >
                  {submitting
                    ? 'Saving...'
                    : editingBranch
                      ? 'Update Branch'
                      : 'Create Branch'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

/*
 * ==========================================
 * ERROR HELPER
 * ==========================================
 */

function getErrorMessage(
  error: unknown,
): string {
  if (
    error instanceof
    Error
  ) {
    return error.message;
  }

  return 'Something went wrong.';
}