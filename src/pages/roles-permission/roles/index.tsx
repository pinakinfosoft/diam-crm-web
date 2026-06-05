// ** MUI Imports
import Card from '@mui/material/Card'
import Grid from '@mui/material/Grid'
import CardHeader from '@mui/material/CardHeader'
import { Box, Button, CardContent, Drawer, IconButton, Table, TableBody, TableCell, TableContainer, TableRow, Tooltip, Typography } from '@mui/material'
import Link from 'next/link'
import { Icon } from '@iconify/react'
import DrawerHeader from 'src/customComponents/components/drawer-header'
import { useEffect, useRef, useState } from 'react'
import TccInput from 'src/customComponents/Form-Elements/inputField'
import OMLCheckBox from 'src/customComponents/Form-Elements/check-box'
import { GET_ALL_ROLES, GET_ALL_MENU_ITEMS, GET_ALL_ACTIONS, ADD_ROLE_CONFIGURATION, GET_ROLE_CONFIGURATION, UPDATE_ROLE_CONFIGRATION } from 'src/services/AppServices'
import { appErrors, DEFAULT_STATUS_CODE_SUCCESS } from 'src/AppConstants'
import { toast } from 'react-hot-toast'
import { IAction, IMenuItem, IRole, IRoleConfiguration, IRolePermissionAccess } from 'src/data/interface'
import React from 'react'
import { ExpandLess, ExpandMore } from '@mui/icons-material'
import DeleteIcon from '@mui/icons-material/Delete';
import { ROLE_DELETE } from 'src/services/AdminServices'
import DeleteDataModel from 'src/customComponents/delete-model'

const Roles = () => {

  // ---- Hook ----
  // const isSuperAdmin = getSuperAdmin()
  const drawerContentRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false)
  const [dialogTitle, setDialogTitle] = useState<'Add' | 'Edit'>('Add')
  const [selectedCheckbox, setSelectedCheckbox] = useState<string[]>([])
  const [isIndeterminateCheckbox, setIsIndeterminateCheckbox] = useState<boolean>(false)
  const [roleList, setRoleList] = useState<IRole[]>([]);
  const [menuItemList, setMenuItemList] = useState<IMenuItem[]>([]);
  const [actionList, setActionList] = useState<IAction[]>([]);
  const [roleName, setRoleName] = useState<string>("");
  const [isRNTouched, setIsRNTouched] = useState<boolean>(false);
  const [editRoleId, setEditRoleId] = useState<number>();
  const [expandedChildIds, setExpandedChildIds] = useState<number[]>([]);
  const [expandedSuperParents, setExpandedSuperParents] = useState<any>([]);

  useEffect(() => {
    fetchData()
  }, []);

  useEffect(() => {
    if (!open) {
      setExpandedChildIds([])
      setExpandedSuperParents([])
    }
  }, [open])

  const fetchData = async () => {
    try {
      const allPromise = Promise.all([GET_ALL_ROLES(), GET_ALL_MENU_ITEMS(), GET_ALL_ACTIONS()])
      const values = await allPromise;

      for (const item of values) {
        if (item.code !== DEFAULT_STATUS_CODE_SUCCESS) {
          toast.error(item?.message);

          return;
        }
      }

      setRoleList(values[0].data);
      setMenuItemList(values[1].data);
      setActionList(values[2].data);

    } catch (e: any) {
      toast.error(e?.data?.message)
    }
  }
  const getAllRoles = async () => {
    try {
      const data = await GET_ALL_ROLES();
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        setRoleList(data.data);
      }
    } catch (e) { }
  }

  const saveRoleConfiguration = async () => {
    try {
      if (!roleName) {
        if (drawerContentRef.current) {
          drawerContentRef.current.scrollTop = 0;
        }
        setIsRNTouched(true);

        return;
      }
      const rolePermissionAccessList: IRolePermissionAccess[] = [];

      let currentMenu = "";
      let actionList: number[] = [];
      for (const checkBox of selectedCheckbox.sort()) {
        const menuAction = checkBox.split('-');
        if (currentMenu !== menuAction[0]) {
          if (actionList.length > 0) {
            rolePermissionAccessList.push({ id_menu_item: parseInt(currentMenu), access: actionList })
          }
          actionList = [];
          currentMenu = menuAction[0];
          actionList.push(parseInt(menuAction[1]));
        } else {
          actionList.push(parseInt(menuAction[1]));
        }
      }
      if (actionList.length > 0) {
        rolePermissionAccessList.push({ id_menu_item: parseInt(currentMenu), access: actionList })
      }

      const paylaod: IRoleConfiguration = {
        role_name: roleName,
        role_permission_access: rolePermissionAccessList,
      }

      if (editRoleId && dialogTitle === "Edit") {
        const data = await UPDATE_ROLE_CONFIGRATION(paylaod, editRoleId);
        if (data.code !== DEFAULT_STATUS_CODE_SUCCESS) {
          toast.error(data?.message)
        } else {
          toast.success(data?.message)
          handleClose();
          getAllRoles()
        }
      } else {
        const data = await ADD_ROLE_CONFIGURATION(paylaod);
        if (data.code !== DEFAULT_STATUS_CODE_SUCCESS) {
          toast.error(data?.message)
        } else {
          toast.success(data?.message)
          handleClose();
          getAllRoles()
        }
      }
    } catch (e: any) {
      toast.error(e?.data?.message)
    }

  }

  useEffect(() => {
    if (editRoleId) {
      fethRoleConfiguration(editRoleId);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editRoleId]);

  const fethRoleConfiguration = async (id: number) => {
    try {
      const data = await GET_ROLE_CONFIGURATION(id);
      if (data.code === DEFAULT_STATUS_CODE_SUCCESS) {
        const roleConfig = data?.data;

        const tempSelectedCheckBox = [];
        for (const item of data.data.role_permission_access) {
          const findMenuItem = menuItemList.find((obj) => obj.id === item.id_menu_item);
          if (findMenuItem) {
            for (const action of item.access) {
              tempSelectedCheckBox.push(`${item.id_menu_item}-${action}`)
            }
          }
        }
        setSelectedCheckbox(tempSelectedCheckBox);
      } else {
        toast.error(data?.message)
      }
    } catch (e) { }
  }

  const handleClickOpen = () => {
    setSelectedCheckbox([])
    setIsIndeterminateCheckbox(false)
    setRoleName("");
    setOpen(!open);
    setIsRNTouched(false);
    if (drawerContentRef.current) {
      drawerContentRef.current.scrollTop = 0;
    }
  }

  const handleClickEditOpen = (id: number) => {
    setSelectedCheckbox([])
    setIsIndeterminateCheckbox(false)
    fethRoleConfiguration(id)
    setRoleName("");
    setOpen(!open);
    setIsRNTouched(false);
    if (drawerContentRef.current) {
      drawerContentRef.current.scrollTop = 0;
    }
  }

  const handleClose = () => {
    setOpen(false)
    setSelectedCheckbox([])
    setIsIndeterminateCheckbox(false)
    setEditRoleId(undefined);
    setRoleName("");
    setIsRNTouched(false);
    if (drawerContentRef.current) {
      drawerContentRef.current.scrollTop = 0;
    }
  }

  const togglePermission = (id: string, childId: number) => {
    const moduleId = id.split('-')[0]
    const viewId = `${moduleId}-1`
    const isView = id === viewId

    let newSelected = [...selectedCheckbox]

    if (isView) {
      if (selectedCheckbox.includes(viewId)) {
        newSelected = newSelected.filter((item) => !item.startsWith(`${moduleId}-`))
      } else {
        newSelected = newSelected.filter((item) => !item.startsWith(`${moduleId}-`))
        newSelected.push(viewId)
      }
    } else {
      if (selectedCheckbox.includes(id)) {
        newSelected = newSelected.filter((item) => item !== id)
      } else {
        newSelected.push(id)
      }
    }

    setSelectedCheckbox(newSelected)
  }

  const handleSelectAllCheckbox = (event: React.ChangeEvent<HTMLInputElement>) => {
    const { checked } = event.target

    if (!checked) {
      setSelectedCheckbox([])
    } else {
      const newSelected: string[] = []

      menuItemList.forEach(row => {
        const id = row.id.toString()
        actionList.forEach(action => {
          newSelected.push(`${id}-${action.id}`)
        })
      })

      setSelectedCheckbox(newSelected)
    }
  }

  useEffect(() => {
    if (selectedCheckbox.length > 0 && selectedCheckbox.length < menuItemList.length * actionList.length) {
      setIsIndeterminateCheckbox(true)
    } else {
      setIsIndeterminateCheckbox(false)
    }
  }, [selectedCheckbox, actionList, menuItemList])

  const [deleteId, setDeleteId] = useState(0)
  const [loadingDelete, setLoadingDelete] = useState(false)
  const [showModelDelete, setShowModelDelete] = useState(false)

  const deleteOnClickHandler = async (data: any) => {
    setDeleteId(data.id)
    setShowModelDelete(!showModelDelete)
  }

  const deleteApi = async (deleteIdData: number) => {
    setLoadingDelete(true)
    try {
      const data = await ROLE_DELETE(deleteIdData)
      if (data.code === 200 || data.code === '200') {
        toast.success(data.message)
        setShowModelDelete(!showModelDelete)
        fetchData()
      } else {
        return toast.error(data.message)
      }
    } catch (e: any) {
      toast.error(e?.data?.message || appErrors.UNKNOWN_ERROR_TRY_AGAIN)
    } finally {
      setLoadingDelete(false)
    }

    return false
  }

  const handleChildToggle = (childIds: number | number[]) => {
    const ids = Array.isArray(childIds) ? childIds : [childIds];
    setExpandedChildIds((prev: number[]) => {
      let newExpanded = [...prev];

      ids.forEach(childId => {
        const hasSub = menuItemList.some(menu => menu.id_parent_menu === Number(childId));
        if (!hasSub) return;

        if (newExpanded.includes(childId)) {
          newExpanded = newExpanded.filter(id => id !== childId);
        } else {
          newExpanded.push(childId);
        }
      });

      return newExpanded;
    });
  };

  const handleSuperParentToggle = (id: any) => {
    setExpandedSuperParents((prev: any) =>
      prev.includes(id) ? prev.filter((i: any) => i !== id) : [...prev, id]
    );
  };

  const renderCards = () =>
    roleList.map((item: any, index: number) => (

      <Grid item xs={12} sm={6} lg={4} key={index}>
        <Card>
          <CardContent sx={{ paddingleft: '24px', paddingRight: '24px', paddingTop: '10px', paddingBottom: '10px' }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography sx={{ color: 'text.secondary' }}>{`Total ${item.user_count} users`}</Typography>
              <IconButton
                onClick={() => deleteOnClickHandler(item)}
                color="primary"
                sx={{
                  width: '15px',
                  '&:hover': {
                    backgroundColor: 'transparent',
                  },
                }}
              >
                <DeleteIcon sx={{ width: '15px' }} />
              </IconButton>
            </Box>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end' }}>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', flexDirection: 'column' }}>
                <Typography variant='h5' sx={{ mb: 1 }}>
                  {item.role_name}
                </Typography>
                <Typography
                  href='/'
                  component={Link}
                  sx={{ color: 'primary.main', textDecoration: 'none' }}
                  onClick={(e: any) => {
                    e.preventDefault()
                    handleClickEditOpen(item.id)
                    setEditRoleId(item.id)
                    setRoleName(item.role_name)
                    setSelectedCheckbox([])
                    setDialogTitle('Edit')
                  }}
                >
                  Edit Role
                </Typography>
              </Box>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    ))

  return (
    <>
      <Card sx={{ mb: 4 }}>
        <CardHeader title='Roles' />
      </Card>
      <Grid container spacing={6} className='match-height'>
        <Grid item xs={12} sm={6} lg={4}>
          <Card>
            <Grid container sx={{ height: '100%' }}>
              <Grid item xs={5}>
                <Box
                  sx={{
                    height: '100%',
                    minHeight: 140,
                    display: 'flex',
                    alignItems: 'flex-end',
                    justifyContent: 'center'
                  }}
                >
                  <img height={122} alt='add-role' src='/images/pages/add-new-role-illustration.png' />
                </Box>
              </Grid>
              <Grid item xs={7}>
                <CardContent sx={{ pl: 0, height: '100%' }}>
                  <Box sx={{ textAlign: 'right' }}>
                    <Button
                      variant='contained'
                      sx={{ mb: 3, whiteSpace: 'nowrap', cursor: 'pointer' }}
                      onClick={() => {
                        handleClickOpen()
                        setEditRoleId(undefined);
                        setRoleName("");
                        setSelectedCheckbox([]);
                        setDialogTitle('Add')
                      }}
                    >
                      Add New Role
                    </Button>
                    <Typography sx={{ color: 'text.secondary' }}>Add role, if it doesn't exist.</Typography>
                  </Box>
                </CardContent>
              </Grid>
            </Grid>
          </Card>
        </Grid>
        {renderCards()}
      </Grid>
      <Drawer
        open={open}
        anchor='right'
        variant='temporary'
        onClose={handleClickOpen}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: { xs: 800, sm: 800 } } }}
      >
        <DrawerHeader
          title={`${dialogTitle} Role`}
          onClick={handleClickOpen}
        />
        <Box ref={drawerContentRef} sx={{ p: theme => theme.spacing(0, 6, 6), overflowY: 'auto', maxHeight: '100vh' }}>
          <Box
            sx={{
              py: 2,
              position: 'sticky',
              top: 0,
              backgroundColor: theme => theme.palette.background.paper,
              zIndex: 1
            }}
          >
            <TccInput
              fullWidth
              label='Role Name'
              value={roleName}
              onChange={(event: any) => {
                setRoleName(event.target.value)
                setIsRNTouched(true)
              }}
            />
            {isRNTouched && !roleName && (
              <Typography variant='body2' sx={{ color: 'red', mt: 1 }}>
                Role name is required
              </Typography>
            )}
          </Box>
          <Typography variant='h6'>Role & Permissions</Typography>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
              px: 2,
              py: 1.5,
              borderBottom: theme => `1px solid ${theme.palette.divider}`
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                fontSize: '0.875rem',
                whiteSpace: 'nowrap',
                textTransform: 'capitalize',
                color: theme => theme.palette.text.primary,
                fontWeight: 500,
              }}
            >
              Administrator Access
              <Tooltip title='Grants complete access to all system features and settings' placement='top'>
                <Box sx={{ ml: 1, display: 'flex' }}>
                  <Icon icon='tabler:info-circle' fontSize='1.25rem' />
                </Box>
              </Tooltip>
            </Box>
            <OMLCheckBox
              label='Select All'
              sx={{ '& .MuiTypography-root': { textTransform: 'capitalize' } }}
              size='small'
              onChange={handleSelectAllCheckbox}
              indeterminate={isIndeterminateCheckbox}
              checked={selectedCheckbox.length === menuItemList.length * actionList.length}
            />
          </Box>
          <TableContainer>
            <Table size='small'>
              <TableBody>
                {menuItemList.map((item) => {
                  const id = item.id.toString();
                  const isParent = item.id_parent_menu === null && item.nav_path === null || item.nav_path === "" || item.nav_path === '/dashboard';
                  if (!isParent) return null;
                  const isExpanded = expandedSuperParents.includes(id);
                  const isExpandedParent = expandedSuperParents.includes(id);

                  return (
                    <React.Fragment key={id}>
                      {/* Parent Row */}
                      <TableRow
                        sx={{
                          backgroundColor: theme => (isExpanded ? theme.palette.action.hover : 'inherit'),
                          '&:hover': { backgroundColor: theme => theme.palette.action.hover },
                          '& .MuiTableCell-root': {
                            borderBottom: theme => `1px solid ${theme.palette.divider}`,
                            pl: 3,
                            py: 1.5,
                          },
                        }}
                      >
                        <TableCell colSpan={actionList.length + 1}>
                          <Box display="flex" alignItems="center" justifyContent="space-between" gap={2} >
                            <OMLCheckBox
                              label={<span style={{ fontWeight: 600, fontSize: '1rem' }}>{item.name}</span>}
                              checked={selectedCheckbox.includes(`${id}-1`)}
                              onChange={() => {
                                const parentViewKey = `${id}-1`;
                                const isChecked = selectedCheckbox.includes(parentViewKey);
                                let updatedSelections = [...selectedCheckbox];
                                if (isChecked) {
                                  updatedSelections = updatedSelections.filter(k => k !== parentViewKey);
                                  menuItemList
                                    .filter(child => child.id_parent_menu === item.id)
                                    .forEach(child => {
                                      const hasSubChildren = menuItemList.some(sub => sub.id_parent_menu === child.id);
                                      if (!hasSubChildren) {
                                        actionList.forEach(action => {
                                          const childActionKey = `${child.id}-${action.id}`;
                                          updatedSelections = updatedSelections.filter(k => k !== childActionKey);
                                        });
                                      }
                                    });

                                } else {
                                  if (!updatedSelections.includes(parentViewKey)) {
                                    updatedSelections.push(parentViewKey);
                                  }
                                  menuItemList
                                    .filter(child => child.id_parent_menu === item.id)
                                    .forEach(child => {
                                      const hasSubChildren = menuItemList.some(sub => sub.id_parent_menu === child.id);

                                      if (!hasSubChildren) {
                                        actionList.forEach(action => {
                                          const childActionKey = `${child.id}-${action.id}`;
                                          if (!updatedSelections.includes(childActionKey)) {
                                            updatedSelections.push(childActionKey);
                                          }
                                        });
                                      }
                                    });
                                }
                                setSelectedCheckbox(updatedSelections);
                              }}
                            />
                            <IconButton
                              size="small"
                              onClick={() => handleSuperParentToggle(id)}
                              aria-label={expandedSuperParents.includes(id) ? "Collapse" : "Expand"}
                            >
                              {expandedSuperParents.includes(id) ? <ExpandLess /> : <ExpandMore />}
                            </IconButton>
                          </Box>
                        </TableCell>
                      </TableRow>

                      {/* Children Rows */}
                      {isExpanded && isExpandedParent &&
                        menuItemList
                          .filter(child => child.id_parent_menu === parseInt(id))
                          .map((child, childIndex) => {
                            const childId = child.id.toString();
                            const subChildren = menuItemList.filter(sub => sub.id_parent_menu === child.id);
                            const isFirstChild = childIndex === 0;
                            const isViewSelected =
                              selectedCheckbox.includes(`${childId}-1`) ||
                              subChildren.some(sub => selectedCheckbox.includes(`${sub.id}-1`));
                            const hasSubChildren = subChildren.length > 0;
                            const isChildExpanded = expandedChildIds.includes(parseInt(childId));

                            return (
                              <React.Fragment key={childId}>
                                {/* Child with Subchildren: Show View + Expand */}
                                {hasSubChildren ? (
                                  <>
                                    <TableRow
                                      sx={{
                                        '& .MuiTableCell-root': {
                                          borderBottom: theme => `1px solid ${theme.palette.divider}`,
                                          borderTop: isFirstChild ? theme => `1px solid ${theme.palette.divider}` : 'none',
                                          py: 1.2,
                                        },
                                        backgroundColor: theme => theme.palette.background.default,
                                      }}
                                    >
                                      <TableCell colSpan={actionList.length + 1} sx={{ pl: 6 }}>
                                        <Box
                                          display="flex"
                                          alignItems="center"
                                          justifyContent="space-between"
                                          gap={2}
                                        >
                                          <span style={{ fontWeight: 500 }}>{child.name}</span>
                                          <Box display="flex" alignItems="center" gap={1}>
                                            <OMLCheckBox
                                              label="View"
                                              size="small"
                                              checked={isViewSelected}
                                              onChange={() => {
                                                const viewKey = `${childId}-1`;
                                                const isChecked = selectedCheckbox.includes(viewKey);
                                                let updatedSelections = [...selectedCheckbox];
                                                if (isChecked) {
                                                  // Remove parent's view and all subchildren actions
                                                  updatedSelections = updatedSelections.filter(k => {
                                                    if (k === viewKey) return false;
                                                    if (subChildren.some(sub => k.startsWith(`${sub.id}-`))) return false;

                                                    return true;
                                                  });
                                                } else {
                                                  // Add parent's view and all subchildren actions
                                                  if (!updatedSelections.includes(viewKey)) {
                                                    updatedSelections.push(viewKey);
                                                  }
                                                  subChildren.forEach(sub => {
                                                    actionList.forEach(action => {
                                                      const subActionKey = `${sub.id}-${action.id}`;
                                                      if (!updatedSelections.includes(subActionKey)) {
                                                        updatedSelections.push(subActionKey);
                                                      }
                                                    });
                                                  });
                                                }
                                                setSelectedCheckbox(updatedSelections);

                                                // Optional: Uncomment if togglePermission is needed without conflict
                                                // togglePermission(viewKey, child.id);
                                              }}
                                            />
                                            <IconButton
                                              size="small"
                                              onClick={() => handleChildToggle(parseInt(childId))}
                                            >
                                              {isChildExpanded ? <ExpandLess /> : <ExpandMore />}
                                            </IconButton>
                                          </Box>
                                        </Box>
                                      </TableCell>
                                    </TableRow>

                                    {/* Subchildren View + Actions */}
                                    {isChildExpanded &&
                                      subChildren.map((subChild, subIndex) => {
                                        const subChildId = subChild.id.toString();
                                        const isSubFirst = subIndex === 0;

                                        return (
                                          <TableRow
                                            key={subChildId}
                                            sx={{
                                              '& .MuiTableCell-root': {
                                                borderBottom: theme => `1px solid ${theme.palette.divider}`,
                                                borderTop: isSubFirst ? theme => `1px solid ${theme.palette.divider}` : 'none',
                                                py: 1.2,
                                              },
                                              backgroundColor: theme => theme.palette.background.default,
                                            }}
                                          >
                                            <TableCell sx={{ pl: 9 }}>
                                              <span style={{ fontWeight: 500 }}>{subChild.name}</span>
                                            </TableCell>

                                            {[...actionList].reverse().map(action => {
                                              const actionKey = `${subChildId}-${action.id}`;
                                              const isView = action.id === 1;
                                              const isViewSelectedForSubChild = selectedCheckbox.includes(`${subChildId}-1`);

                                              return (
                                                <TableCell key={action.id}>
                                                  <OMLCheckBox
                                                    label={action.action_name}
                                                    size="small"
                                                    id={`${subChildId}-${action.action_name}`}
                                                    onChange={() => togglePermission(actionKey, subChild.id)}
                                                    checked={selectedCheckbox.includes(actionKey)}
                                                    disabled={!isView && !isViewSelectedForSubChild}
                                                  />
                                                </TableCell>
                                              );
                                            })}
                                          </TableRow>
                                        );
                                      })}
                                  </>
                                ) : (

                                  // Child with No Subchildren
                                  <TableRow
                                    sx={{
                                      '& .MuiTableCell-root': {
                                        borderBottom: theme => `1px solid ${theme.palette.divider}`,
                                        borderTop: isFirstChild ? theme => `1px solid ${theme.palette.divider}` : 'none',
                                        py: 1.2,
                                      },
                                      backgroundColor: theme => theme.palette.background.default,
                                    }}
                                  >
                                    <TableCell sx={{ pl: 6 }}>
                                      <span style={{ fontWeight: 500 }}>{child.name}</span>
                                    </TableCell>
                                    {[...actionList].reverse().map(action => {
                                      const actionKey = `${childId}-${action.id}`;
                                      const isView = action.id === 1;
                                      const isViewSelectedForChild = selectedCheckbox.includes(`${childId}-1`);

                                      return (
                                        <TableCell key={action.id}>
                                          <OMLCheckBox
                                            label={action.action_name}
                                            size="small"
                                            id={`${childId}-${action.action_name}`}
                                            onChange={() => togglePermission(actionKey, child.id)}
                                            checked={selectedCheckbox.includes(actionKey)}
                                            disabled={!isView && !isViewSelectedForChild}
                                          />
                                        </TableCell>
                                      );
                                    })}
                                  </TableRow>
                                )}
                              </React.Fragment>
                            );
                          })}
                    </React.Fragment>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
          <Box sx={{ display: 'flex', alignItems: 'center', mt: 6, justifyContent: 'center' }}>
            <Button variant='contained' sx={{ mr: 3 }} onClick={saveRoleConfiguration} >
              Submit
            </Button>
            <Button variant='outlined' color='secondary' onClick={handleClose}>
              Cancel
            </Button>
          </Box>
        </Box>
        <DeleteDataModel isloading={loadingDelete} title={'Are you Sure You would like to delete this Role ?'} showModel={showModelDelete} toggle={() => setShowModelDelete(false)} onClick={() => deleteApi(deleteId)} />
      </Drawer>
    </>
  )
}

export default Roles